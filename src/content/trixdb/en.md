# TrixDB
The best thing about AI is that it makes your most absurd dreams look only slightly absurd.

What if there were an embeddable database, like SQLite or H2, but with [table partitioning](preview:partitions)? What if it spoke Oracle SQL, with [CONNECT BY](preview:tree), [(+)](preview:plus) and everything else?

What if it ran in memory and cloned the whole database in microseconds, so that every integration test could start from scratch without paying for it?

And the cherry on top: what if real Oracle clients could connect to it over the network, without noticing the difference? Your application runs its tests without waiting for a container to wake up, or donating half your RAM to it.

And what if, after all that, it were still surprisingly fast? In memory, finding a row by its key takes 1.4 microseconds, about 5 times less than in Turso.\*

Well, it exists, and you can play with it right here.

## Oracle, please don't sue me
This project is not affiliated with Oracle in any way. It's a tribute, lovingly made by someone who can't afford the license, let alone the lawyer.

## A homemade database? What about my data?
Fair, that's the first thing I would ask too. That's why TrixDB takes ACID seriously:
- **Atomicity:** either everything goes in, or nothing does. If a statement fails halfway, it's undone completely.
- **Consistency:** keys, `UNIQUE` and `NOT NULL` always hold. And whatever it doesn't support is an error, instead of pretending that it worked.
- **Isolation:** `READ COMMITTED` by default or `SERIALIZABLE`, like Oracle. Whoever changes a row locks it, and whoever comes next waits their turn.
- **Durability:** on disk, a commit only returns once the data is truly written. The tests kill the process halfway through a write, on purpose, and check that the database comes back whole.

Much of the credit here goes to [redb](https://github.com/cberner/redb), which takes care of the hardest part: writing to disk without losing or corrupting anything.

Now, jokes aside: **don't put production data in TrixDB.** It has automated tests, but it has never been proven in the real world. Use it for testing, prototypes and curiosity.

## How it works
It's pure Rust all the way down, with no other database hiding underneath. TrixDB doesn't translate Oracle SQL into another dialect: it parses, plans and executes every query itself.
- **Storage:** key-value with MVCC, where every change creates a new version instead of overwriting the old one. On disk, redb takes care of that. In memory, a tree of its own.
- **Clones:** since nothing is overwritten, a clone shares its data with the original and only copies what changes.
- **Network:** an optional server speaks TNS, the Oracle protocol, with clients like python-oracledb, JDBC and ODP.NET.

## More absurdity is on the way
- **MySQL too:** an interface that is compatible in protocol, syntax, types and functions.
- **Other languages:** FFI bindings, to embed TrixDB in Java and .NET applications, among others.

Yes, Oracle owns MySQL too. The request above still stands.

\* In the [benchmarks](https://github.com/Levyks/trixdb/blob/master/bench/RUST_ENGINES_COMPARISON.md) against other Rust databases, it wins at some things and loses at others.
