<?php
/* Recebe o formulário do site e envia-o por e-mail. Destino: mudar aqui se for preciso. */
const DESTINO = 'geral@rcautomacao.pt';
const REMETENTE = 'site@rcautomacao.pt';   /* tem de ser um endereço do próprio domínio */

header('Content-Type: application/json; charset=utf-8');
function sair(int $c, string $m): void { http_response_code($c); echo json_encode(['mensagem' => $m], JSON_UNESCAPED_UNICODE); exit; }
if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'POST') sair(405, 'Método não permitido');

$linha = fn(string $k, int $n): string => mb_substr(trim(preg_replace('/[\r\n\0]+/', ' ', (string)($_POST[$k] ?? ''))), 0, $n);
$nome = $linha('nome', 120); $tel = $linha('telefone', 40); $assunto = $linha('assunto', 120);
$email = filter_var($linha('email', 200), FILTER_VALIDATE_EMAIL);
$msg = mb_substr(trim((string)($_POST['mensagem'] ?? '')), 0, 6000);
if ($nome === '' || !$email || $msg === '' || empty($_POST['consentimento'])) sair(422, 'Faltam dados');

$corpo = "$msg\n\n--\n$nome\n$tel\n$email\n\nAutorizou o uso dos dados para resposta ao contacto.";
$cab = ['From' => 'Site RC Automação <' . REMETENTE . '>', 'Reply-To' => $email, 'MIME-Version' => '1.0', 'Content-Type' => 'text/plain; charset=utf-8'];
$cab['From'] = mb_encode_mimeheader('Site RC Automação', 'UTF-8') . ' <' . REMETENTE . '>';
$ok = mail(DESTINO, mb_encode_mimeheader("Site: $assunto", 'UTF-8'), $corpo, $cab, '-f' . REMETENTE);
$ok ? sair(200, 'Enviada') : sair(500, 'Não foi possível enviar');
