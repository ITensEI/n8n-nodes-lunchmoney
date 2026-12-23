import type { IDataObject, IExecuteFunctions, IHttpRequestMethods, INodeExecutionData } from 'n8n-workflow';
export type NumericFields = Record<string, 'integer' | 'number'>;
export interface BulkOptions {
    method: IHttpRequestMethods;
    path: string;
    batchSize: number;
}
export interface UpdateManyOptions extends BulkOptions {
    numericFields: NumericFields;
}
export interface CreateInBulkOptions extends UpdateManyOptions {
    requestFields: Record<string, string>;
}
export declare function coerceNumericFields(body: IDataObject, fields: NumericFields): void;
export declare function parseIdList(value: unknown): number[];
export declare function parseTagFields(fields: IDataObject): void;
export declare function createInBulk(this: IExecuteFunctions, options: CreateInBulkOptions): Promise<INodeExecutionData[]>;
export declare function updateManyInBulk(this: IExecuteFunctions, options: UpdateManyOptions): Promise<INodeExecutionData[]>;
export declare function deleteManyInBulk(this: IExecuteFunctions, options: BulkOptions): Promise<INodeExecutionData[]>;
