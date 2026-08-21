function log(req, level, message, meta) {
  const id = req && req.correlationId ? req.correlationId : '-';
  const out = { ts: new Date().toISOString(), level, correlationId: id, message };
  if (meta) out.meta = meta;
  console.log(JSON.stringify(out));
}

module.exports = { log };
