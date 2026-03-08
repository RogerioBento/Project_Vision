# Ponto de rollback – OdontoVision

Esta pasta contém uma **cópia do estado do projeto** antes da implementação da lista completa de melhorias/validações.

**Data do backup:** momento anterior ao envio da lista de melhorias pelo usuário.

---

## Quando usar

Use este rollback **se**, após testar as novas melhorias/validações, algo não funcionar como esperado e você quiser **voltar à versão anterior** (com validação de CPF em Pacientes já aplicada, mas sem as demais alterações da lista).

---

## Como reverter (restaurar esta versão)

Copie os arquivos **desta pasta** de volta para os caminhos indicados, **sobrescrevendo** os atuais.

### PowerShell (na raiz do projeto OdontoVision)

```powershell
# Raiz do projeto (ajuste o caminho se necessário)
$raiz = "c:\Users\roger\OneDrive\Documentos\Projetos Hostinger\BentoSystems\OdontoVision"
$rb = "$raiz\_rollback_antes_melhorias"

# API
Copy-Item "$rb\api\controllers\PacienteController.php" "$raiz\api\controllers\" -Force
Copy-Item "$rb\api\controllers\UsuarioController.php" "$raiz\api\controllers\" -Force
Copy-Item "$rb\api\utils\CpfHelper.php" "$raiz\api\utils\" -Force
Copy-Item "$rb\api\models\Paciente.php" "$raiz\api\models\" -Force

# Frontend
Copy-Item "$rb\src\utils\formatters.js" "$raiz\src\utils\" -Force
Copy-Item "$rb\src\components\ModalPacienteForm.jsx" "$raiz\src\components\" -Force
Copy-Item "$rb\src\components\ModalUsuarioForm.jsx" "$raiz\src\components\" -Force
```

Depois de restaurar, rode **`npm run build`** e, se usar **public_html**, copie de novo **dist/** e **api/** para **public_html/**.

---

## Arquivos incluídos no backup

| Pasta de origem (projeto) | Arquivo |
|---------------------------|---------|
| api/controllers/          | PacienteController.php, UsuarioController.php |
| api/utils/                | CpfHelper.php |
| api/models/               | Paciente.php |
| src/utils/                | formatters.js |
| src/components/           | ModalPacienteForm.jsx, ModalUsuarioForm.jsx |

Se forem criados ou alterados **outros** arquivos pelas melhorias (novos helpers, outros controllers, outras páginas), você pode precisar reverter esses arquivos manualmente ou pedir um novo backup/rollback após a implementação.
