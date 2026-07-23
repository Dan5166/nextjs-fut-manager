/**
 * Tipos mínimos para `sql.js`: el paquete no trae sus propios .d.ts y no hay
 * `@types/sql.js` publicado, así que sin esto `npm run build` falla al type-checkear
 * `lib/db.ts`. Solo declara la superficie que usamos — si se empieza a usar más API
 * de sql.js, hay que agregarla acá.
 */
declare module 'sql.js' {
  export type SqlValue = number | string | Uint8Array | null;

  export interface QueryExecResult {
    columns: string[];
    values: SqlValue[][];
  }

  export interface Statement {
    bind(values?: Record<string, SqlValue> | SqlValue[]): boolean;
    step(): boolean;
    getAsObject(): Record<string, SqlValue>;
    free(): boolean;
  }

  export class Database {
    constructor(data?: ArrayLike<number> | Buffer | null);
    run(sql: string): Database;
    exec(sql: string): QueryExecResult[];
    prepare(sql: string): Statement;
    export(): Uint8Array;
    close(): void;
  }

  export interface SqlJsStatic {
    Database: typeof Database;
  }

  export interface InitSqlJsConfig {
    /** Resuelve dónde está el binario .wasm (lo leemos de node_modules, sin red). */
    locateFile?: (file: string) => string;
  }

  export default function initSqlJs(config?: InitSqlJsConfig): Promise<SqlJsStatic>;
}
