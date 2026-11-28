export interface PrismaStringFilter {
    contains?: string;
    startsWith?: string;
    endsWith?: string;
    equals?: string;
    not?: string;
    in?: string[];
    notIn?: string[];
    mode?: "insensitive" | "default";
}

export interface PrismaNumberFilter {
    equals?: number;
    not?: number;
    lt?: number;
    lte?: number;
    gt?: number;
    gte?: number;
    in?: number[];
    notIn?: number[];
}

export interface PrismaWhereConditions {
    OR?: Record<string, unknown>[];
    AND?: Record<string, unknown>[];
    NOT?: Record<string, unknown>[];
    [key: string]: unknown;
}

export interface PrismaFindManyArgs {
    where?: Record<string, unknown>;
    include?: Record<string, unknown>;
    select?: Record<string, boolean | Record<string, unknown>>;
    orderBy?: Record<string, unknown> | Record<string, unknown>[];
    skip?: number;
    take?: number;
}

export interface PrismaCountArgs {
    where?: Record<string, unknown>;
}

export interface PrismaModelDelegate {
    findMany(args?: any): Promise<any[]>;
    count(args?: any): Promise<number>;
}

export interface IQueryParams {
    searchTerm?: string;
    search?: string;
    page?: string | number;
    limit?: string | number;
    sortBy?: string;
    sortOrder?: "asc" | "desc" | string;
    fields?: string;
    include?: string;
    [key: string]: unknown;
}

export interface IQueryConfig {
    searchableFields?: string[];
    filterableFields?: string[];
    numericFields?: string[];
}

export interface IQueryMeta {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
}

export interface IQueryResult<T> {
    data: T[];
    meta: IQueryMeta;
}
