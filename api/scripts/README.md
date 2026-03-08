# Scripts na pasta api/scripts

Esta pasta não contém scripts executáveis no servidor. O Hostinger pode retornar **403** ao acessar PHP em `/api/scripts/`, e o fluxo recomendado é usar **SQL gerado localmente**.

## Cadastrar ou corrigir usuários/senhas

Use o script Node na raiz do projeto:

- **Script:** `scripts/gerar-sql-usuarios.cjs`
- **Saída:** `scripts/usuarios_odontovision.sql`

Na raiz do projeto (com Node instalado):

```bash
npm install bcryptjs --save-dev
node scripts/gerar-sql-usuarios.cjs
```

Depois execute o SQL gerado no **phpMyAdmin** do Hostinger.

Instruções completas e tabela de usuários/senhas estão em **`scripts/README.md`** (na raiz do projeto).
