export interface GraphqlError {
    message: string;
    path?: (string | number)[];
    extensions?: {
        code?: string;
    };
}

export interface GraphqlResponse<T> {
    data: T;
    errors: GraphqlError[];
}
