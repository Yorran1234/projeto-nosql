const functions = require("firebase-functions");
const express = require("express");
const cors = require("cors");
const neo4j = require("neo4j-driver");

const app = express();
app.use(cors({ origin: true }));
app.use(express.json());

// 🔗 Conexão com Neo4j Aura
const driver = neo4j.driver(
  "neo4j+s://d65aa6fb.databases.neo4j.io",
  neo4j.auth.basic("neo4j", "ZgfWxdm2xilfOh_dqv-2eHRGI62aRGVdnl4L78dWEnI")
);

// Teste
app.get("/ping", (req, res) => {
  res.json({ ok: true, message: "API funcionando 🎬" });
});

//
// ---------------- CADASTRAR FILME ----------------
//
app.post("/filmes", async (req, res) => {
  const { id, titulo, genero, atores = [] } = req.body;
  const session = driver.session();
  try {
    // 1️⃣ Criar/atualizar filme
    await session.run(
      `MERGE (f:Filme {id:$id})
       SET f.titulo=$titulo, f.genero=$genero`,
      { id, titulo, genero }
    );

    // 2️⃣ Criar nós de atores e conectar
    for (const ator of atores) {
      await session.run(
        `MERGE (a:Ator {nome:$ator})
         MERGE (f:Filme {id:$id})
         MERGE (a)-[:ATUOU_EM]->(f)`,
        { ator, id }
      );
    }

    // 3️⃣ Relacionar filmes por gênero
    await session.run(
      `MATCH (f1:Filme {id:$id}), (f2:Filme)
       WHERE f1.genero = f2.genero AND f1.id <> f2.id
       MERGE (f1)-[:RELACIONADO_GENERO]->(f2)`,
      { id }
    );

    // 4️⃣ Relacionar filmes por atores em comum
    await session.run(
      `MATCH (f1:Filme {id:$id})<-[:ATUOU_EM]-(a:Ator)-[:ATUOU_EM]->(f2:Filme)
       WHERE f1.id <> f2.id
       MERGE (f1)-[:RELACIONADO_ATOR]->(f2)`,
      { id }
    );

    res.status(201).json({ ok: true, message: "Filme criado com atores e relacionamentos!" });
  } catch (err) {
    console.error("Erro Neo4j:", err);
    res.status(500).json({ error: err.message });
  } finally {
    await session.close();
  }
});

//
// ---------------- FILMES RELACIONADOS ----------------
//
app.get("/relacionados/:id", async (req, res) => {
  const session = driver.session();
  try {
    const result = await session.run(
      `MATCH (f:Filme {id:$id})-[:RELACIONADO_GENERO|RELACIONADO_ATOR]->(rel)
       RETURN DISTINCT rel LIMIT 8`,
      { id: req.params.id }
    );
    res.json(result.records.map((r) => r.get("rel").properties));
  } finally {
    await session.close();
  }
});

//
// ---------------- CURTIR ----------------
//
app.post("/curtir", async (req, res) => {
  const { userId, filmeId } = req.body;
  const session = driver.session();
  await session.run(
    `MERGE (u:Usuario {id:$userId})
     MERGE (f:Filme {id:$filmeId})
     MERGE (u)-[:CURTIU {data: datetime()}]->(f)`,
    { userId, filmeId }
  );
  res.json({ ok: true });
});

//
// ---------------- ASSISTIR ----------------
//
app.post("/assistir", async (req, res) => {
  const { userId, filmeId } = req.body;
  const session = driver.session();
  await session.run(
    `MERGE (u:Usuario {id:$userId})
     MERGE (f:Filme {id:$filmeId})
     MERGE (u)-[:ASSISTIU {data: datetime()}]->(f)`,
    { userId, filmeId }
  );
  res.json({ ok: true });
});
// ---------------- RECOMENDAÇÕES ----------------
app.get("/recomendacoes/:userId", async (req, res) => {
  const userId = req.params.userId;
  const session = driver.session();

  try {
    // 🎭 Recomendação por gênero
    const porGeneroResult = await session.run(
      `
      MATCH (u:Usuario {id:$userId})-[r:ASSISTIU|CURTIU]->(f:Filme)
      WITH u, collect(DISTINCT f.genero) AS generos
      UNWIND generos AS g
      MATCH (fx:Filme {genero:g})
      RETURN g AS genero, collect(DISTINCT fx)[0..10] AS filmes
      `,
      { userId }
    );

    const porGenero = porGeneroResult.records.map(rec => ({
      genero: rec.get("genero"),
      filmes: rec.get("filmes").map(f => ({
        id: f.properties.id,
        titulo: f.properties.titulo,
      })),
    }));

    // 👥 Recomendação por ator
    const porAtorResult = await session.run(
      `
      MATCH (u:Usuario {id:$userId})-[r:ASSISTIU|CURTIU]->(f:Filme)<-[:ATUOU_EM]-(a:Ator)
      WITH u, collect(DISTINCT a) AS atores
      UNWIND atores AS ator
      MATCH (ator)-[:ATUOU_EM]->(fx:Filme)
      RETURN ator.nome AS ator, collect(DISTINCT fx)[0..10] AS filmes
      `,
      { userId }
    );

    const porAtor = porAtorResult.records.map(rec => ({
      ator: rec.get("ator"),
      filmes: rec.get("filmes").map(f => ({
        id: f.properties.id,
        titulo: f.properties.titulo,
      })),
    }));

    res.json({ porGenero, porAtor });
  } catch (err) {
    console.error("Erro em /recomendacoes:", err);
    res.status(500).json({ error: err.message });
  } finally {
    await session.close();
  }
});

// Debug
app.get("/debug-neo4j", async (req, res) => {
  const session = driver.session();
  try {
    await session.run("RETURN 1 AS ok");
    res.json({ ok: true, message: "Conexão com Neo4j funcionando" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  } finally {
    session.close();
  }
});

exports.api = functions.https.onRequest(app);
