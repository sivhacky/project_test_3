// graphql/resolver.js — DELIBERATELY VULNERABLE TEST FIXTURE.
const db = require("../db");
module.exports = {
  Query: {
    // VULN(sql-injection): filter concatenated into query
    search: (_, { filter }) => db.query("SELECT * FROM users WHERE " + filter),  // VULN(graphql-sqli)
    // VULN(arbitrary-query): executes raw SQL from the client
    raw: (_, { sql }) => db.query(sql),                                          // VULN(arbitrary-sql)
    user: (_, { id }) => db.query("SELECT * FROM users WHERE id = " + id),       // VULN(sqli + idor)
  },
  Mutation: {
    // VULN(mass-assignment): parses client JSON and updates all fields incl. role
    update: (_, { input }) => db.update("users", JSON.parse(input)),             // VULN(mass-assignment)
  },
};
// VULN(introspection-enabled + no-depth-limit): server started without disabling introspection
// new ApolloServer({ introspection: true, validationRules: [] })                // VULN(introspection + no-query-depth-limit)
