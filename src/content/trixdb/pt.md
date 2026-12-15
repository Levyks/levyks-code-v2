# TrixDB
O melhor da IA é que ela faz os seus sonhos mais absurdos parecerem só meio absurdos.

E se existisse um banco de dados embarcável, como SQLite ou H2, mas com [particionamento de tabelas](preview:partitions)? E se ele falasse o SQL do Oracle, com [CONNECT BY](preview:tree), [(+)](preview:plus) e tudo mais?

E se ele rodasse em memória e clonasse o banco inteiro em microssegundos, para cada teste de integração começar do zero sem pagar por isso?

E a cereja do bolo: e se clientes Oracle de verdade se conectassem a ele pela rede, sem notar a diferença? Sua aplicação roda os testes sem esperar um container acordar, nem doar metade da sua RAM para ele.

E se, no fim das contas, ele ainda fosse surpreendentemente rápido? Em memória, buscar uma linha pela chave leva 1,4 microssegundo, umas 5 vezes menos que no Turso.\*

Pois ele existe, e você pode brincar com ele aqui mesmo.

## Oracle, por favor, não me processe
Este projeto não tem nenhuma ligação com a Oracle. É uma homenagem, feita com carinho por alguém que não tem dinheiro para a licença, muito menos para o advogado.

## Um banco caseiro? E os meus dados?
Justo, é a primeira coisa que eu também perguntaria. Por isso, o TrixDB leva ACID a sério:
- **Atomicidade:** ou entra tudo, ou não entra nada. Se um comando falha no meio, ele é desfeito por inteiro.
- **Consistência:** chaves, `UNIQUE` e `NOT NULL` valem sempre. E o que ele não suporta dá erro, em vez de fingir que funcionou.
- **Isolamento:** `READ COMMITTED` por padrão ou `SERIALIZABLE`, como no Oracle. Quem altera uma linha a bloqueia, e quem chega depois espera a vez.
- **Durabilidade:** em disco, o commit só responde depois que os dados estão gravados de verdade. Os testes derrubam o processo no meio da gravação, de propósito, e conferem se o banco volta inteiro.

Boa parte do mérito aqui é do [redb](https://github.com/cberner/redb), que cuida da parte mais difícil: gravar no disco sem perder nem corromper nada.

Agora, sem brincadeira: **não coloque dados de produção no TrixDB.** Ele tem testes automatizados, mas nunca foi posto à prova no mundo real. Use para testes, protótipos e curiosidade.

## Como funciona
É tudo Rust puro, sem nenhum outro banco escondido embaixo. O TrixDB não traduz o SQL do Oracle para outro dialeto: ele mesmo interpreta, planeja e executa cada consulta.
- **Armazenamento:** chave-valor com MVCC, em que cada alteração cria uma versão nova em vez de sobrescrever a antiga. No disco, quem cuida disso é o redb. Em memória, uma árvore própria.
- **Clones:** como nada é sobrescrito, um clone compartilha os dados com o original e só copia o que mudar.
- **Rede:** um servidor opcional fala TNS, o protocolo do Oracle, com clientes como python-oracledb, JDBC e ODP.NET.

## E vem mais absurdo por aí
- **MySQL também:** uma interface compatível no protocolo, na sintaxe, nos tipos e nas funções.
- **Outras linguagens:** bindings via FFI, para embarcar o TrixDB em aplicações Java, .NET e companhia.

Sim, o MySQL também é da Oracle. O pedido lá de cima continua valendo.

\* Nos [benchmarks](https://github.com/Levyks/trixdb/blob/master/bench/RUST_ENGINES_COMPARISON.md) com outros bancos em Rust, ele ganha em algumas coisas e perde em outras.
