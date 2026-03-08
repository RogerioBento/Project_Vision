<?php

require_once __DIR__ . '/../middleware/AuthMiddleware.php';
require_once __DIR__ . '/../controllers/AuthController.php';
require_once __DIR__ . '/../controllers/PacienteController.php';
require_once __DIR__ . '/../controllers/AtendimentoController.php';
require_once __DIR__ . '/../controllers/OdontogramaController.php';
require_once __DIR__ . '/../controllers/PagamentoController.php';
require_once __DIR__ . '/../controllers/ParcelaController.php';
require_once __DIR__ . '/../controllers/InadimplenteController.php';
require_once __DIR__ . '/../controllers/RelatorioController.php';
require_once __DIR__ . '/../controllers/UsuarioController.php';

class Router
{
    private string $method;
    private string $path;

    public function __construct()
    {
        $this->method = $_SERVER['REQUEST_METHOD'];
        $route = $_GET['route'] ?? '';
        if ($route !== '') {
            $this->path = '/' . trim($route, '/');
        } else {
            $uri = parse_url($_SERVER['REQUEST_URI'], PHP_URL_PATH);
            $this->path = preg_replace('#^/api/#', '/', $uri) ?: '/';
        }
        $this->path = '/' . trim($this->path, '/');
        if ($this->path === '') {
            $this->path = '/';
        }
    }

    private function requireAuth(): ?object
    {
        $auth = AuthMiddleware::handle();
        if (!$auth) {
            http_response_code(401);
            header('Content-Type: application/json');
            echo json_encode(['success' => false, 'message' => 'Token inválido ou ausente.']);
            return null;
        }
        return $auth;
    }

    public function run(): void
    {
        $authController = new AuthController();

        // POST /auth/login (público)
        if ($this->method === 'POST' && $this->path === '/auth/login') {
            $authController->login();
            return;
        }

        // POST /auth/logout (público)
        if ($this->method === 'POST' && $this->path === '/auth/logout') {
            $authController->logout();
            return;
        }

        // GET /auth/me (protegido)
        if ($this->method === 'GET' && $this->path === '/auth/me') {
            $auth = $this->requireAuth();
            if ($auth) {
                $authController->me($auth);
            }
            return;
        }

        // ---------- PACIENTES (todos protegidos) ----------
        $auth = $this->requireAuth();
        if (!$auth) {
            return;
        }
        $pacienteController = new PacienteController($auth);

        if ($this->method === 'GET' && $this->path === '/pacientes') {
            $pacienteController->list();
            return;
        }
        if ($this->method === 'POST' && $this->path === '/pacientes') {
            $pacienteController->create();
            return;
        }
        if (preg_match('#^/pacientes/(\d+)$#', $this->path, $m)) {
            $id = (int) $m[1];
            if ($this->method === 'GET') {
                $pacienteController->get($id);
            } elseif ($this->method === 'PUT') {
                $pacienteController->update($id);
            } elseif ($this->method === 'DELETE') {
                $pacienteController->delete($id);
            } else {
                $this->notFound();
            }
            return;
        }
        if (preg_match('#^/pacientes/(\d+)/odontograma$#', $this->path, $m)) {
            if ($this->method === 'GET') {
                $pacienteController->getOdontograma((int) $m[1]);
            } else {
                $this->notFound();
            }
            return;
        }
        if (preg_match('#^/pacientes/(\d+)/pagamentos$#', $this->path, $m)) {
            if ($this->method === 'GET') {
                $pacienteController->getPagamentos((int) $m[1]);
            } else {
                $this->notFound();
            }
            return;
        }
        if (preg_match('#^/pacientes/(\d+)/atendimentos$#', $this->path, $m)) {
            if ($this->method === 'GET') {
                $pacienteController->getAtendimentos((int) $m[1]);
            } else {
                $this->notFound();
            }
            return;
        }

        // ---------- ATENDIMENTOS ----------
        $atendimentoController = new AtendimentoController($auth);
        if ($this->method === 'GET' && $this->path === '/atendimentos') {
            $atendimentoController->list();
            return;
        }
        if ($this->method === 'POST' && $this->path === '/atendimentos') {
            $atendimentoController->create();
            return;
        }
        if (preg_match('#^/atendimentos/(\d+)/status$#', $this->path, $m)) {
            if ($this->method === 'PATCH') {
                $atendimentoController->updateStatus((int) $m[1]);
            } else {
                $this->notFound();
            }
            return;
        }
        if (preg_match('#^/atendimentos/(\d+)/finalizar$#', $this->path, $m)) {
            if ($this->method === 'POST') {
                $atendimentoController->finalizar((int) $m[1]);
            } else {
                $this->notFound();
            }
            return;
        }
        if (preg_match('#^/atendimentos/(\d+)$#', $this->path, $m)) {
            $id = (int) $m[1];
            if ($this->method === 'GET') {
                $atendimentoController->get($id);
            } elseif ($this->method === 'PUT') {
                $atendimentoController->update($id);
            } else {
                $this->notFound();
            }
            return;
        }

        // ---------- AGENDA (usa atendimentos com is_agendado=1) ----------
        if ($this->method === 'GET' && $this->path === '/agenda') {
            $atendimentoController->agenda();
            return;
        }
        if ($this->method === 'POST' && $this->path === '/agenda') {
            $atendimentoController->createAgenda();
            return;
        }
        if (preg_match('#^/agenda/(\d+)$#', $this->path, $m)) {
            $id = (int) $m[1];
            if ($this->method === 'PUT') {
                $atendimentoController->update($id);
            } elseif ($this->method === 'DELETE') {
                $atendimentoController->delete($id);
            } else {
                $this->notFound();
            }
            return;
        }

        // ---------- ODONTOGRAMA ----------
        $odontogramaController = new OdontogramaController($auth);
        if (preg_match('#^/odontograma/(\d+)$#', $this->path, $m)) {
            $id = (int) $m[1];
            if ($this->method === 'GET') {
                $odontogramaController->getByPaciente($id);
            } else {
                $this->notFound();
            }
            return;
        }
        if ($this->method === 'POST' && $this->path === '/odontograma') {
            $odontogramaController->create();
            return;
        }
        if (preg_match('#^/odontograma/registro/(\d+)$#', $this->path, $m)) {
            $id = (int) $m[1];
            if ($this->method === 'PUT') {
                $odontogramaController->update($id);
            } elseif ($this->method === 'DELETE') {
                $odontogramaController->delete($id);
            } else {
                $this->notFound();
            }
            return;
        }

        // ---------- PAGAMENTOS ----------
        $pagamentoController = new PagamentoController($auth);
        if ($this->method === 'GET' && $this->path === '/pagamentos') {
            $pagamentoController->list();
            return;
        }
        if ($this->method === 'POST' && $this->path === '/pagamentos') {
            $pagamentoController->create();
            return;
        }
        if (preg_match('#^/pagamentos/(\d+)$#', $this->path, $m)) {
            $id = (int) $m[1];
            if ($this->method === 'GET') {
                $pagamentoController->get($id);
            } elseif ($this->method === 'PUT') {
                $pagamentoController->update($id);
            } elseif ($this->method === 'DELETE') {
                $pagamentoController->delete($id);
            } else {
                $this->notFound();
            }
            return;
        }

        // ---------- PARCELAS ----------
        $parcelaController = new ParcelaController($auth);
        if ($this->method === 'GET' && $this->path === '/parcelas') {
            $parcelaController->list();
            return;
        }
        if (preg_match('#^/parcelas/(\d+)/pagar$#', $this->path, $m)) {
            if ($this->method === 'PATCH') {
                $parcelaController->pagar((int) $m[1]);
            } else {
                $this->notFound();
            }
            return;
        }
        if (preg_match('#^/parcelas/(\d+)/estornar$#', $this->path, $m)) {
            if ($this->method === 'PATCH') {
                $parcelaController->estornar((int) $m[1]);
            } else {
                $this->notFound();
            }
            return;
        }

        // ---------- INADIMPLENTES ----------
        if ($this->method === 'GET' && $this->path === '/inadimplentes') {
            (new InadimplenteController($auth))->list();
            return;
        }

        // ---------- RELATÓRIOS ----------
        $relatorioController = new RelatorioController($auth);
        if ($this->method === 'GET' && $this->path === '/relatorios/dashboard') {
            $relatorioController->dashboard();
            return;
        }
        if ($this->method === 'GET' && $this->path === '/relatorios/comparativo') {
            $relatorioController->comparativo();
            return;
        }
        if ($this->method === 'GET' && $this->path === '/relatorios/csv/pagamentos') {
            $relatorioController->csvPagamentos();
            return;
        }
        if ($this->method === 'GET' && $this->path === '/relatorios/csv/parcelas-pendentes') {
            $relatorioController->csvParcelasPendentes();
            return;
        }
        if ($this->method === 'GET' && $this->path === '/relatorios/csv/inadimplencia') {
            $relatorioController->csvInadimplencia();
            return;
        }
        if ($this->method === 'GET' && $this->path === '/relatorios/csv/fluxo-caixa') {
            $relatorioController->csvFluxoCaixa();
            return;
        }

        // GET /usuarios/dentistas — lista dentistas para dropdown (protegido)
        if ($this->method === 'GET' && $this->path === '/usuarios/dentistas') {
            require_once __DIR__ . '/../models/Usuario.php';
            $list = Usuario::listDentistas();
            header('Content-Type: application/json');
            echo json_encode(['success' => true, 'data' => $list]);
            return;
        }

        // ---------- USUÁRIOS (ADMIN) ----------
        $usuarioController = new UsuarioController($auth);
        if ($this->method === 'GET' && $this->path === '/usuarios') {
            $usuarioController->list();
            return;
        }
        if ($this->method === 'POST' && $this->path === '/usuarios') {
            $usuarioController->create();
            return;
        }
        if (preg_match('#^/usuarios/(\d+)/toggle-ativo$#', $this->path, $m)) {
            if ($this->method === 'PATCH') {
                $usuarioController->toggleAtivo((int) $m[1]);
            } else {
                $this->notFound();
            }
            return;
        }
        if (preg_match('#^/usuarios/(\d+)$#', $this->path, $m)) {
            $id = (int) $m[1];
            if ($this->method === 'GET') {
                $usuarioController->get($id);
            } elseif ($this->method === 'PUT') {
                $usuarioController->update($id);
            } elseif ($this->method === 'DELETE') {
                $usuarioController->delete($id);
            } else {
                $this->notFound();
            }
            return;
        }

        $this->notFound();
    }

    private function notFound(): void
    {
        http_response_code(404);
        header('Content-Type: application/json');
        echo json_encode(['success' => false, 'message' => 'Rota não encontrada.']);
    }
}
