# API Documentation - User Routes

Este documento descreve o contrato de cada rota do módulo de usuários.

## Rotas Disponíveis

### 1. POST `/user/login`

Autentica um usuário e retorna um token JWT de acesso.

#### Autenticação
Não requerida.

#### Request Body

```json
{
  "email": "string",
  "password": "string"
}
```

**Campos obrigatórios:**
- `email` (string): Email do usuário
- `password` (string): Senha do usuário

#### Respostas

**200 OK** - Login bem-sucedido
```json
{
  "message": "Successfully",
  "statusCode": 200,
  "request": {
    "method": "POST",
    "description": "Successfully login with user credentials",
    "url": "http://api-url/v1/user/login",
    "token": "jwt-token-here"
  }
}
```

**401 Unauthorized** - Email ou senha inválidos
```json
{
  "message": "Email or password is invalid",
  "statusCode": 401,
  "request": {
    "method": "POST",
    "description": "Try to login with user credentials",
    "url": "http://api-url/v1/user/login"
  }
}
```

**401 Unauthorized** - Falha na autenticação (senha incorreta)
```json
{
  "message": "Authentication failure, email or password is invalid",
  "statusCode": 401,
  "errorMessage": "Error message details",
  "request": {
    "method": "POST",
    "description": "Try to login with user credentials",
    "url": "http://api-url/v1/user/login"
  }
}
```

**404 Not Found** - Usuário não encontrado
```json
{
  "message": "Authentication failure",
  "statusCode": 404,
  "request": {
    "method": "POST",
    "description": "Try to login with current credentials, user authentication failure",
    "url": "http://api-url/v1/user/login"
  }
}
```

**500 Internal Server Error** - Erro ao gerar token
```json
{
  "message": "Failure",
  "statusCode": 500,
  "request": {
    "method": "POST",
    "description": "Failed to login with user credentials",
    "url": "http://api-url/v1/user/login",
    "error": "Error message details"
  }
}
```

#### Observações
- O email é normalizado automaticamente (convertido para minúsculas)
- O token JWT retornado deve ser usado no header `Authorization` para rotas protegidas
- O token contém os dados do usuário: `_id`, `_username`, `_email`, `_avatar`

---

### 2. POST `/user/register`

Registra um novo usuário no sistema.

#### Autenticação
Não requerida.

#### Request Body

```json
{
  "username": "string",
  "email": "string",
  "password": "string"
}
```

**Campos obrigatórios:**
- `username` (string): Nome de usuário
- `email` (string): Email do usuário
- `password` (string): Senha do usuário (será criptografada)

#### Respostas

**201 Created** - Usuário registrado com sucesso
```json
{
  "message": "Successfully registered user",
  "statusCode": 200,
  "request": {
    "method": "POST",
    "description": "Try to register new user on application",
    "url": "http://api-url/v1/users/register"
  }
}
```

**422 Unprocessable Entity** - Parâmetros faltando
```json
{
  "message": "Failed to register user, missing params",
  "statusCode": 422,
  "request": {
    "method": "POST",
    "description": "Try to register new user on application",
    "url": "http://api-url/v1/users/register"
  }
}
```

**409 Conflict** - Email já cadastrado
```json
{
  "message": "Failure to register new user",
  "statusCode": 409,
  "request": {
    "method": "POST",
    "description": "Try to register new user on application",
    "url": "http://api-url/v1/users/register"
  }
}
```

#### Observações
- O email é normalizado automaticamente (convertido para minúsculas)
- A senha é criptografada antes de ser armazenada no banco de dados
- O usuário recebe automaticamente a role `USER` ao se registrar
- O campo `_created_at` é preenchido automaticamente com a data/hora atual

---

### 3. GET `/user/me`

Retorna os dados do usuário autenticado.

#### Autenticação
**Requerida** - Token JWT no header `Authorization`

#### Headers

```
Authorization: Bearer <jwt-token>
```

#### Respostas

**200 OK** - Dados do usuário retornados com sucesso
```json
{
  "message": "Successfully",
  "statusCode": 200,
  "request": {
    "method": "GET",
    "description": "Try to get user data",
    "url": "http://api-url/v1/user/me"
  },
  "user": {
    "_id": "user-id",
    "_username": "username",
    "_email": "user@example.com",
    "_avatar": "avatar-url-or-null"
  }
}
```

**400 Bad Request** - Falha ao buscar dados do usuário
```json
{
  "message": "Failure to get user data",
  "statusCode": 400,
  "request": {
    "method": "GET",
    "description": "Try to get user data",
    "url": "http://api-url/v1/user/me"
  }
}
```

**401 Unauthorized** - ID do usuário não encontrado (token inválido ou ausente)
```json
{
  "message": "User ID not found. Authentication required.",
  "statusCode": 401,
  "request": {
    "method": "GET",
    "description": "Try to get user data",
    "url": "http://api-url/user/me"
  }
}
```

**401 Unauthorized** - Header de autorização ausente
```json
{
  "message": "Authorization header is missing",
  "statusCode": 401,
  "request": {
    "method": "GET",
    "description": "Authentication required",
    "url": "http://api-url/v1/user/me"
  }
}
```

**401 Unauthorized** - Formato do header de autorização inválido
```json
{
  "message": "Invalid authorization header format. Expected: Bearer <token>",
  "statusCode": 401,
  "request": {
    "method": "GET",
    "description": "Authentication required",
    "url": "http://api-url/v1/user/me"
  }
}
```

**403 Forbidden** - Token inválido ou expirado
```json
{
  "message": "Invalid or expired token",
  "statusCode": 403,
  "request": {
    "method": "GET",
    "description": "Token is expired or invalid!",
    "url": "http://api-url/v1/user/me"
  }
}
```

#### Observações
- Esta rota requer autenticação via middleware `authMiddleware`
- O token JWT é validado e decodificado pelo middleware
- O ID do usuário é extraído do token e convertido para ObjectId
- Os dados retornados são adaptados pelo `UserAdapter` e não incluem informações sensíveis como a senha

---

## Estrutura de Erros Padrão

Todas as rotas seguem um padrão consistente de resposta de erro:

```json
{
  "message": "Descrição do erro",
  "statusCode": 400,
  "request": {
    "method": "HTTP_METHOD",
    "description": "Descrição da requisição",
    "url": "http://api-url/endpoint"
  }
}
```

Alguns erros podem incluir campos adicionais:
- `errorMessage`: Mensagem de erro detalhada
- `error`: Detalhes do erro (para erros 500)

---

## Exemplos de Uso

### Login
```bash
curl -X POST http://api-url/v1/user/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "user@example.com",
    "password": "senha123"
  }'
```

### Registro
```bash
curl -X POST http://api-url/v1/user/register \
  -H "Content-Type: application/json" \
  -d '{
    "username": "novousuario",
    "email": "novo@example.com",
    "password": "senha123"
  }'
```

### Obter dados do usuário
```bash
curl -X GET http://api-url/v1/user/me \
  -H "Authorization: Bearer <jwt-token>"
```

