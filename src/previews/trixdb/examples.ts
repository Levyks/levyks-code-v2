import type { MessageKey } from '@/i18n';

export interface Example {
  /** Also the topic that links in the text use, as in `[text](preview:tree)`. */
  id: string;
  name: MessageKey;
  /** Shown as a comment above the query. */
  note: MessageKey;
  sql: string;
}

export const examples: Example[] = [
  {
    id: 'salaries',
    name: 'trixdb.example.salaries',
    note: 'trixdb.example.salaries.note',
    sql: `SELECT ename, job, sal
FROM emp
WHERE sal >= 2500
ORDER BY sal DESC, ename;`,
  },
  {
    id: 'payroll',
    name: 'trixdb.example.payroll',
    note: 'trixdb.example.payroll.note',
    sql: `SELECT d.dname, COUNT(*) AS people, SUM(e.sal) AS payroll
FROM emp e
JOIN dept d ON d.deptno = e.deptno
GROUP BY d.dname
ORDER BY payroll DESC;`,
  },
  {
    id: 'tree',
    name: 'trixdb.example.tree',
    note: 'trixdb.example.tree.note',
    sql: `SELECT LEVEL, ename, SYS_CONNECT_BY_PATH(ename, '/') AS path
FROM emp
START WITH mgr IS NULL
CONNECT BY PRIOR empno = mgr
ORDER SIBLINGS BY ename;`,
  },
  {
    id: 'plus',
    name: 'trixdb.example.plus',
    note: 'trixdb.example.plus.note',
    sql: `SELECT d.dname,
       NVL(e.ename, '-') AS ename,
       DECODE(e.job, 'PRESIDENT', 'the boss',
                     'MANAGER',   'thinks so too',
                     NULL,        'nobody works here',
                                  'does the work') AS role
FROM dept d, emp e
WHERE e.deptno (+) = d.deptno
  AND d.loc IN ('NEW YORK', 'BOSTON')
ORDER BY d.dname, e.sal DESC;`,
  },
  {
    id: 'pivot',
    name: 'trixdb.example.pivot',
    note: 'trixdb.example.pivot.note',
    sql: `SELECT *
FROM (SELECT job, deptno, sal FROM emp)
PIVOT (
  SUM(sal) FOR deptno IN (
    10 AS accounting, 20 AS research, 30 AS sales
  )
)
ORDER BY job;`,
  },
  {
    id: 'plsql',
    name: 'trixdb.example.plsql',
    note: 'trixdb.example.plsql.note',
    sql: `BEGIN
  FOR boss IN (SELECT empno, sal FROM emp WHERE job = 'MANAGER') LOOP
    UPDATE emp
    SET sal = sal + boss.sal * 0.1
    WHERE mgr = boss.empno;
  END LOOP;
END;
/

SELECT m.ename AS boss, e.ename, e.sal
FROM emp e
JOIN emp m ON m.empno = e.mgr
WHERE m.job = 'MANAGER'
ORDER BY boss, e.ename;`,
  },
  {
    id: 'partitions',
    name: 'trixdb.example.partitions',
    note: 'trixdb.example.partitions.note',
    sql: `CREATE TABLE sales (
  id      NUMBER PRIMARY KEY,
  sold_at TIMESTAMP NOT NULL,
  amount  NUMBER(10, 2)
)
PARTITION BY RANGE (sold_at)
INTERVAL (NUMTOYMINTERVAL(1, 'MONTH'))
(PARTITION p0 VALUES LESS THAN (TIMESTAMP '2026-01-01 00:00:00'));

INSERT INTO sales VALUES
  (1, TIMESTAMP '2026-01-15 10:00:00', 120),
  (2, TIMESTAMP '2026-01-20 16:30:00', 80),
  (3, TIMESTAMP '2026-03-02 09:15:00', 250);

SELECT partition_name
FROM user_tab_partitions
WHERE table_name = 'SALES'
ORDER BY partition_position;`,
  },
];
