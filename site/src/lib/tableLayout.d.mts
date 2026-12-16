export function isNumericCell(text: string): boolean;
export function tableLayout(header: string[], body: string[][]): { cols: string[]; sticky: boolean };
export function plainText(html: string): string;
export const KEEP_TOGETHER: RegExp;
export function keepFiguresTogether(html: string): string;
