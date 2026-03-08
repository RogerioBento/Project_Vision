# Scripts – OdontoVision

## Corrigir senha da dentista + cadastrar Vera, Carla e Dr. Adriano (sem PHP no servidor)

Como o Hostinger pode retornar **403** ao acessar um `.php` na raiz ou em `/api/scripts/`, use o **SQL pronto** abaixo. Nada precisa rodar no servidor.

### Passo a passo

1. **Abra o arquivo** `scripts/usuarios_odontovision.sql` neste projeto (ou copie o bloco SQL abaixo).

2. **No Hostinger**, abra o **phpMyAdmin** e selecione o banco do OdontoVision.

3. Vá na aba **SQL**, cole todo o conteúdo do arquivo (ou o bloco abaixo) e clique em **Executar**.

4. Pronto. Senhas:

   | Usuário      | E-mail                          | Senha        |
   |-------------|----------------------------------|--------------|
   | Dra. Bianca | dentistabianca@consultorio.com | **dentist123** |
   | Vera        | vera@consultorio.com            | **recep123**   |
   | Carla       | carla@consultorio.com           | **recep123**   |
   | Dr. Adriano | adriano@consultorio.com         | **adriano123** |

### Gerar um novo SQL (outras senhas ou e-mails)

Se quiser mudar senhas ou e-mails, no seu PC (com Node instalado):

```bash
# Instalar dependência (só uma vez)
npm install bcryptjs --save-dev

# Gerar o arquivo scripts/usuarios_odontovision.sql
node scripts/gerar-sql-usuarios.cjs
```

Edite `scripts/gerar-sql-usuarios.cjs` para alterar senhas, nomes ou e-mails antes de rodar.

---
No Hostinger use apenas o SQL no phpMyAdmin (gerado por `scripts/gerar-sql-usuarios.cjs`).
