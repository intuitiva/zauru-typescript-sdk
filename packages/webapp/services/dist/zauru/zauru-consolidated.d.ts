import type { Session } from "@remix-run/node";
import { AxiosUtilsResponse, ConsolidateAccountingStateGraphQL, ConsolidateGraphQL, GeneratePDFBody, NewConsolidatedBody, PDFResult } from "@zauru-sdk/types";
/**
 *
 * @param headers
 * @returns
 */
export declare const createConsolidated: (headers: any, body: NewConsolidatedBody) => Promise<AxiosUtilsResponse<{
    id: number;
}>>;
export declare const deleteConsolidated: (headers: any, id: number | string) => Promise<AxiosUtilsResponse<boolean>>;
/**
 * generateConsolidatePDF
 * @param headers
 * @param body
 */
export declare const generateConsolidatePDF: (headers: any, session: Session, body: GeneratePDFBody) => Promise<AxiosUtilsResponse<{
    status: number;
    zid: number;
}>>;
/**
 * getConsolidatedPDFResult
 * @param headers
 * @param zid
 * @returns
 */
export declare const getConsolidatedPDFResult: (headers: any, zid: number | string) => Promise<AxiosUtilsResponse<PDFResult>>;
/**
 *
 * @param session
 * @param dates
 * @returns
 */
export declare const getConsolidatesBetweenDates: (session: Session, dates: {
    startDate: string;
    endDate: string;
}) => Promise<AxiosUtilsResponse<ConsolidateGraphQL[]>>;
/**
 * Estado contable de consolidados: si tienen partida y qué partidas de
 * recepción siguen vivas. Sirve para detectar los que quedaron a medias.
 */
export declare const getConsolidateAccountingStates: (session: Session, consolidateIds: Array<number | string>) => Promise<AxiosUtilsResponse<ConsolidateAccountingStateGraphQL[]>>;
