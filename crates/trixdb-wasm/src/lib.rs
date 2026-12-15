//! Runs SQL on a fresh clone of a small database.

use serde::Serialize;
use trixdb::{Database, DbError, MemoryTemplate, Outcome, QueryCursor, SessionConfig, Value};
use trixdb_core::codes;
use trixdb_sql::{parser::split_statements, values::value_to_display_string};
use wasm_bindgen::prelude::*;

/// More rows than this would only make the page slow.
const MAX_ROWS: usize = 500;

#[wasm_bindgen]
pub struct Playground {
    template: MemoryTemplate,
}

#[wasm_bindgen]
impl Playground {
    /// Creates the database that every run starts from.
    #[wasm_bindgen(constructor)]
    pub fn new(setup: &str) -> Result<Self, String> {
        let database = Database::in_memory().map_err(message)?;
        execute(&database, setup).map_err(message)?;
        let template = database.memory_template().map_err(message)?;
        Ok(Self { template })
    }

    /// Runs the statements on a clone of the database, which is then
    /// thrown away. Returns the last outcome, as JSON.
    pub fn run(&self, sql: &str) -> Result<String, String> {
        let database = self.template.fork().map_err(message)?;
        let outcome = execute(&database, sql).map_err(message)?;
        serde_json::to_string(&outcome).map_err(|e| e.to_string())
    }
}

#[derive(Serialize)]
#[serde(tag = "type", rename_all = "camelCase")]
enum RunOutcome {
    Rows {
        columns: Vec<Column>,
        rows: Vec<Vec<Option<String>>>,
        #[serde(rename = "isTruncated")]
        is_truncated: bool,
    },
    Changed {
        count: u64,
    },
    Done,
}

#[derive(Serialize)]
#[serde(rename_all = "camelCase")]
struct Column {
    name: String,
    is_number: bool,
}

fn execute(database: &Database, script: &str) -> Result<RunOutcome, DbError> {
    let mut session = database.session_with(SessionConfig {
        schema: "SCOTT".into(),
        ..SessionConfig::oracle()
    });
    let mut last = RunOutcome::Done;
    for statement in statements(script)? {
        last = match session.execute(&statement, &[])?.outcome {
            Outcome::Rows(cursor) => read_rows(cursor)?,
            Outcome::Mutation(result) => RunOutcome::Changed {
                count: result.affected,
            },
            Outcome::Command | Outcome::Plsql(_) => RunOutcome::Done,
        };
    }
    session.commit()?;
    Ok(last)
}

/// Splits the script as SQL*Plus does: at semicolons, except inside of
/// PL/SQL blocks, which end at a line with nothing but a slash.
fn statements(script: &str) -> Result<Vec<String>, DbError> {
    let mut statements = Vec::new();
    let mut rest = script;
    while !rest.trim().is_empty() {
        let (part, tail) = split_at_slash(rest);
        match find_block(part) {
            Some(start) => {
                statements.extend(split_statements(&part[..start])?);
                statements.push(part[start..].trim().to_owned());
            }
            None => statements.extend(split_statements(part)?),
        }
        rest = tail;
    }
    Ok(statements)
}

fn split_at_slash(script: &str) -> (&str, &str) {
    let mut end = 0;
    for line in script.split_inclusive('\n') {
        if line.trim() == "/" {
            return (&script[..end], &script[end + line.len()..]);
        }
        end += line.len();
    }
    (script, "")
}

/// Where a line starts with `DECLARE` or `BEGIN`.
fn find_block(script: &str) -> Option<usize> {
    let mut start = 0;
    for line in script.split_inclusive('\n') {
        let word = line.split_whitespace().next().unwrap_or_default();
        if ["DECLARE", "BEGIN"]
            .iter()
            .any(|k| word.eq_ignore_ascii_case(k))
        {
            return Some(start);
        }
        start += line.len();
    }
    None
}

fn read_rows(mut cursor: QueryCursor) -> Result<RunOutcome, DbError> {
    let names: Vec<_> = cursor.columns().iter().map(|c| c.name.clone()).collect();
    let mut is_number = vec![false; names.len()];
    let mut rows = Vec::new();
    let mut is_truncated = false;
    while let Some(row) = cursor.next_row()? {
        if rows.len() == MAX_ROWS {
            is_truncated = true;
            break;
        }
        for (flag, value) in is_number.iter_mut().zip(&row.values) {
            *flag |= matches!(
                value,
                Value::Int64(_) | Value::Float64(_) | Value::Decimal(_)
            );
        }
        rows.push(row.values.iter().map(to_text).collect());
    }
    let columns = names
        .into_iter()
        .zip(is_number)
        .map(|(name, is_number)| Column { name, is_number })
        .collect();
    Ok(RunOutcome::Rows {
        columns,
        rows,
        is_truncated,
    })
}

fn to_text(value: &Value) -> Option<String> {
    (!value.is_null()).then(|| value_to_display_string(value))
}

/// The error as Oracle clients show it, with its famous code.
fn message(error: DbError) -> String {
    let text = error.to_string();
    if text.starts_with("ORA-") {
        return text;
    }
    format!("ORA-{:05}: {text}", codes::oracle(&error))
}
