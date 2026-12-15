type SqlValue = string | number | null;

interface Table {
  name: string;
  columns: { name: string; type: string }[];
  rows: SqlValue[][];
}

/** The tables that every Oracle developer has met: the ones of the user SCOTT. */
export const tables: Table[] = [
  {
    name: 'EMP',
    columns: [
      { name: 'EMPNO', type: 'NUMBER(4)' },
      { name: 'ENAME', type: 'VARCHAR2(10)' },
      { name: 'JOB', type: 'VARCHAR2(9)' },
      { name: 'MGR', type: 'NUMBER(4)' },
      { name: 'SAL', type: 'NUMBER(7,2)' },
      { name: 'COMM', type: 'NUMBER(7,2)' },
      { name: 'DEPTNO', type: 'NUMBER(2)' },
    ],
    rows: [
      [7369, 'SMITH', 'CLERK', 7902, 800, null, 20],
      [7499, 'ALLEN', 'SALESMAN', 7698, 1600, 300, 30],
      [7521, 'WARD', 'SALESMAN', 7698, 1250, 500, 30],
      [7566, 'JONES', 'MANAGER', 7839, 2975, null, 20],
      [7654, 'MARTIN', 'SALESMAN', 7698, 1250, 1400, 30],
      [7698, 'BLAKE', 'MANAGER', 7839, 2850, null, 30],
      [7782, 'CLARK', 'MANAGER', 7839, 2450, null, 10],
      [7788, 'SCOTT', 'ANALYST', 7566, 3000, null, 20],
      [7839, 'KING', 'PRESIDENT', null, 5000, null, 10],
      [7844, 'TURNER', 'SALESMAN', 7698, 1500, 0, 30],
      [7876, 'ADAMS', 'CLERK', 7788, 1100, null, 20],
      [7900, 'JAMES', 'CLERK', 7698, 950, null, 30],
      [7902, 'FORD', 'ANALYST', 7566, 3000, null, 20],
      [7934, 'MILLER', 'CLERK', 7782, 1300, null, 10],
    ],
  },
  {
    name: 'DEPT',
    columns: [
      { name: 'DEPTNO', type: 'NUMBER(2)' },
      { name: 'DNAME', type: 'VARCHAR2(14)' },
      { name: 'LOC', type: 'VARCHAR2(13)' },
    ],
    rows: [
      [10, 'ACCOUNTING', 'NEW YORK'],
      [20, 'RESEARCH', 'DALLAS'],
      [30, 'SALES', 'CHICAGO'],
      [40, 'OPERATIONS', 'BOSTON'],
    ],
  },
];

/** The SQL that creates and fills the tables. */
export function setupScript(): string {
  return tables
    .flatMap(({ name, columns, rows }) => [
      `CREATE TABLE ${name} (${columns.map((column) => `${column.name} ${column.type}`).join(', ')});`,
      ...rows.map((row) => `INSERT INTO ${name} VALUES (${row.map(toLiteral).join(', ')});`),
    ])
    .join('\n');
}

function toLiteral(value: SqlValue): string {
  return typeof value === 'string' ? `'${value}'` : String(value ?? 'NULL');
}
