import {
    IQueryConfig,
    IQueryParams,
    IQueryResult,
    PrismaCountArgs,
    PrismaFindManyArgs,
    PrismaModelDelegate,
    PrismaNumberFilter,
    PrismaStringFilter,
    PrismaWhereConditions,
} from "../interface/query.interface";

const EXCLUDED_QUERY_KEYS = new Set([
    "searchTerm",
    "search",
    "page",
    "limit",
    "sortBy",
    "sortOrder",
    "fields",
    "include",
    "scope",
]);

const RANGE_OPERATORS = new Set([
    "lt",
    "lte",
    "gt",
    "gte",
    "equals",
    "not",
    "contains",
    "startsWith",
    "endsWith",
]);

export class QueryBuilder<
    T,
    TWhereInput = Record<string, unknown>,
    TInclude = Record<string, unknown>,
> {
    private query: PrismaFindManyArgs;
    private countQuery: PrismaCountArgs;
    private page: number = 1;
    private limit: number = 10;
    private skip: number = 0;
    private selectFields: Record<string, boolean> | undefined;

    constructor(
        private model: PrismaModelDelegate,
        private queryParams: IQueryParams,
        private config: IQueryConfig = {},
    ) {
        this.query = {
            where: {},
            orderBy: { createdAt: "desc" },
            skip: 0,
            take: 10,
        };

        this.countQuery = {
            where: {},
        };
    }

    search(): this {
        const rawSearch = this.queryParams.searchTerm ?? this.queryParams.search;
        const searchTerm =
            typeof rawSearch === "string" ? rawSearch.trim() : undefined;
        const { searchableFields } = this.config;

        if (searchTerm && searchableFields && searchableFields.length > 0) {
            const stringFilter: PrismaStringFilter = {
                contains: searchTerm,
                mode: "insensitive",
            };

            const searchConditions = searchableFields.map((field) =>
                this.buildNestedCondition(field, stringFilter),
            );

            this.where({ OR: searchConditions } as TWhereInput);
        }

        return this;
    }

    filter(): this {
        const { filterableFields } = this.config;
        const queryWhere = this.query.where as Record<string, unknown>;
        const countWhere = this.countQuery.where as Record<string, unknown>;

        for (const key of Object.keys(this.queryParams)) {
            if (EXCLUDED_QUERY_KEYS.has(key)) continue;

            const value = this.queryParams[key];
            if (value === undefined || value === "") continue;

            const isAllowed =
                !filterableFields ||
                filterableFields.length === 0 ||
                filterableFields.includes(key);

            if (!isAllowed) continue;

            const parsedValue =
                typeof value === "object" && value !== null && !Array.isArray(value)
                    ? this.parseRangeFilter(value as Record<string, string | number>)
                    : this.parseFilterValue(key, value);

            if (key.includes(".")) {
                const nestedCondition = this.buildNestedCondition(key, parsedValue);
                this.query.where = this.deepMerge(queryWhere, nestedCondition);
                this.countQuery.where = this.deepMerge(countWhere, nestedCondition);
                continue;
            }

            queryWhere[key] = parsedValue;
            countWhere[key] = parsedValue;
        }

        return this;
    }

    paginate(): this {
        const parsedPage = Number(this.queryParams.page);
        const parsedLimit = Number(this.queryParams.limit);

        this.page = Number.isFinite(parsedPage) && parsedPage >= 1 ? Math.floor(parsedPage) : 1;
        this.limit =
            Number.isFinite(parsedLimit) && parsedLimit >= 1
                ? Math.min(100, Math.floor(parsedLimit))
                : 10;
        this.skip = (this.page - 1) * this.limit;

        this.query.skip = this.skip;
        this.query.take = this.limit;

        return this;
    }

    sort(): this {
        const sortBy =
            typeof this.queryParams.sortBy === "string" &&
            this.queryParams.sortBy.trim() !== ""
                ? this.queryParams.sortBy.trim()
                : "createdAt";
        const sortOrder = this.queryParams.sortOrder === "asc" ? "asc" : "desc";

        this.query.orderBy = this.buildOrderBy(sortBy, sortOrder);

        return this;
    }

    fields(): this {
        const fieldsParam = this.queryParams.fields;

        if (fieldsParam && typeof fieldsParam === "string") {
            const fieldsArray = fieldsParam
                .split(",")
                .map((field) => field.trim())
                .filter(Boolean);

            if (fieldsArray.length > 0) {
                this.selectFields = {};
                for (const field of fieldsArray) {
                    this.selectFields[field] = true;
                }
                this.query.select = this.selectFields;
                delete this.query.include;
            }
        }

        return this;
    }

    include(relation: TInclude): this {
        if (this.selectFields) return this;

        this.query.include = {
            ...(this.query.include as Record<string, unknown>),
            ...(relation as Record<string, unknown>),
        };

        return this;
    }

    dynamicInclude(
        includeConfig: Record<string, unknown>,
        defaultInclude?: string[],
    ): this {
        if (this.selectFields) return this;

        const result: Record<string, unknown> = {};

        defaultInclude?.forEach((field) => {
            if (includeConfig[field]) {
                result[field] = includeConfig[field];
            }
        });

        if (typeof this.queryParams.include === "string") {
            this.queryParams.include
                .split(",")
                .map((relation) => relation.trim())
                .forEach((relation) => {
                    if (includeConfig[relation]) {
                        result[relation] = includeConfig[relation];
                    }
                });
        }

        this.query.include = {
            ...(this.query.include as Record<string, unknown>),
            ...result,
        };

        return this;
    }

    where(condition: TWhereInput): this {
        const cond = condition as Record<string, unknown>;
        this.query.where = this.mergeWhereConditions(
            this.query.where as Record<string, unknown>,
            cond,
        );
        this.countQuery.where = this.mergeWhereConditions(
            this.countQuery.where as Record<string, unknown>,
            cond,
        );

        return this;
    }

    private mergeWhereConditions(
        target: Record<string, unknown>,
        source: Record<string, unknown>,
    ): Record<string, unknown> {
        if (target.OR && source.OR) {
            const existingAnd = Array.isArray(target.AND)
                ? [...(target.AND as unknown[])]
                : target.AND
                  ? [target.AND]
                  : [];
            const { OR: _sourceOr, ...restSource } = source;
            const merged = this.deepMerge(target, restSource);
            return {
                ...merged,
                AND: [...existingAnd, { OR: source.OR }],
            };
        }

        return this.deepMerge(target, source);
    }

    async execute(): Promise<IQueryResult<T>> {
        const [total, data] = await Promise.all([
            this.model.count(this.countQuery),
            this.model.findMany(this.query),
        ]);

        return {
            data: data as T[],
            meta: {
                page: this.page,
                limit: this.limit,
                total,
                totalPages: Math.ceil(total / this.limit),
            },
        };
    }

    async count(): Promise<number> {
        return this.model.count(this.countQuery);
    }

    getQuery(): PrismaFindManyArgs {
        return this.query;
    }

    private buildNestedCondition(
        fieldPath: string,
        value: unknown,
    ): Record<string, unknown> {
        const parts = fieldPath.split(".");

        if (parts.length === 2) {
            const [relation, nestedField] = parts;
            return { [relation]: { [nestedField]: value } };
        }

        if (parts.length === 3) {
            const [relation, nestedRelation, nestedField] = parts;
            return {
                [relation]: {
                    some: {
                        [nestedRelation]: {
                            [nestedField]: value,
                        },
                    },
                },
            };
        }

        return { [fieldPath]: value };
    }

    private buildOrderBy(
        sortBy: string,
        sortOrder: "asc" | "desc",
    ): Record<string, unknown> {
        const parts = sortBy.split(".");

        if (parts.length === 2) {
            const [relation, nestedField] = parts;
            return { [relation]: { [nestedField]: sortOrder } };
        }

        if (parts.length === 3) {
            const [relation, nestedRelation, nestedField] = parts;
            return {
                [relation]: {
                    [nestedRelation]: { [nestedField]: sortOrder },
                },
            };
        }

        return { [sortBy]: sortOrder };
    }

    private deepMerge(
        target: Record<string, unknown>,
        source: Record<string, unknown>,
    ): Record<string, unknown> {
        const result: Record<string, unknown> = { ...target };

        for (const key of Object.keys(source)) {
            const sourceVal = source[key];
            const targetVal = result[key];

            if (
                sourceVal &&
                typeof sourceVal === "object" &&
                !Array.isArray(sourceVal) &&
                targetVal &&
                typeof targetVal === "object" &&
                !Array.isArray(targetVal)
            ) {
                result[key] = this.deepMerge(
                    targetVal as Record<string, unknown>,
                    sourceVal as Record<string, unknown>,
                );
            } else {
                result[key] = sourceVal;
            }
        }

        return result;
    }

    private parseFilterValue(key: string, value: unknown): unknown {
        if (value === "true") return true;
        if (value === "false") return false;

        if (Array.isArray(value)) {
            return { in: value.map((item) => this.parseFilterValue(key, item)) };
        }

        if (
            this.config.numericFields?.includes(key) &&
            typeof value === "string" &&
            value !== "" &&
            !Number.isNaN(Number(value))
        ) {
            return Number(value);
        }

        return value;
    }

    private parseRangeFilter(
        value: Record<string, string | number>,
    ): PrismaNumberFilter | PrismaStringFilter | Record<string, unknown> {
        const rangeQuery: Record<string, string | number | (string | number)[]> = {};

        for (const operator of Object.keys(value)) {
            const operatorValue = value[operator];
            const parsedValue =
                typeof operatorValue === "string" &&
                operatorValue !== "" &&
                !Number.isNaN(Number(operatorValue))
                    ? Number(operatorValue)
                    : operatorValue;

            if (RANGE_OPERATORS.has(operator)) {
                rangeQuery[operator] = parsedValue;
            } else if (operator === "in" || operator === "notIn") {
                rangeQuery[operator] = Array.isArray(operatorValue)
                    ? operatorValue
                    : [parsedValue];
            }
        }

        return Object.keys(rangeQuery).length > 0 ? rangeQuery : value;
    }
}
