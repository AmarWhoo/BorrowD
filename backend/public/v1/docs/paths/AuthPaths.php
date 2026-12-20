<?php
use OpenApi\Attributes as OA;

class AuthPaths
{
    #[OA\Post(
        path: '/auth/register',
        tags: ['auth'],
        summary: 'Create an account (the role is always user) and log in',
        security: [],
        requestBody: new OA\RequestBody(
            required: true,
            content: new OA\JsonContent(
                required: ['first_name', 'last_name', 'email', 'password'],
                properties: [
                    new OA\Property(property: 'first_name', type: 'string', example: 'Emina'),
                    new OA\Property(property: 'last_name', type: 'string', example: 'Begić'),
                    new OA\Property(property: 'email', type: 'string', format: 'email', example: 'emina@library.ba'),
                    new OA\Property(property: 'password', type: 'string', format: 'password', example: 'secret123'),
                    new OA\Property(property: 'password_confirm', type: 'string', format: 'password', example: 'secret123')
                ]
            )
        ),
        responses: [
            new OA\Response(
                response: 201,
                description: 'User and JWT',
                content: new OA\JsonContent(ref: '#/components/schemas/AuthResponse')
            ),
            new OA\Response(
                response: 400,
                description: 'Invalid data or e-mail already taken',
                content: new OA\JsonContent(ref: '#/components/schemas/Error')
            )
        ]
    )]
    public function postAuthRegister() {}

    #[OA\Post(
        path: '/auth/login',
        tags: ['auth'],
        summary: 'Log in with e-mail and password',
        security: [],
        requestBody: new OA\RequestBody(
            required: true,
            content: new OA\JsonContent(
                required: ['email', 'password'],
                properties: [
                    new OA\Property(property: 'email', type: 'string', format: 'email', example: 'admin@library.ba'),
                    new OA\Property(property: 'password', type: 'string', format: 'password', example: 'admin123')
                ]
            )
        ),
        responses: [
            new OA\Response(
                response: 200,
                description: 'User and JWT',
                content: new OA\JsonContent(ref: '#/components/schemas/AuthResponse')
            ),
            new OA\Response(
                response: 401,
                description: 'Invalid email or password',
                content: new OA\JsonContent(ref: '#/components/schemas/Error')
            )
        ]
    )]
    public function postAuthLogin() {}

    #[OA\Get(
        path: '/auth/me',
        tags: ['auth'],
        summary: 'The logged-in user',
        responses: [
            new OA\Response(
                response: 200,
                description: 'Current user',
                content: new OA\JsonContent(ref: '#/components/schemas/User')
            ),
            new OA\Response(
                response: 401,
                description: 'Missing or invalid token',
                content: new OA\JsonContent(ref: '#/components/schemas/Error')
            )
        ]
    )]
    public function getAuthMe() {}

    #[OA\Put(
        path: '/auth/me',
        tags: ['auth'],
        summary: 'Update my name or password',
        requestBody: new OA\RequestBody(
            required: true,
            content: new OA\JsonContent(
                properties: [
                    new OA\Property(property: 'first_name', type: 'string', example: 'Amar'),
                    new OA\Property(property: 'last_name', type: 'string', example: 'Hodžić'),
                    new OA\Property(property: 'password', type: 'string', format: 'password', example: 'newpass123',
                                    description: 'Optional'),
                    new OA\Property(property: 'password_confirm', type: 'string', format: 'password', example: 'newpass123')
                ]
            )
        ),
        responses: [
            new OA\Response(
                response: 200,
                description: 'Updated user',
                content: new OA\JsonContent(ref: '#/components/schemas/User')
            ),
            new OA\Response(
                response: 400,
                description: 'Invalid data',
                content: new OA\JsonContent(ref: '#/components/schemas/Error')
            ),
            new OA\Response(
                response: 401,
                description: 'Missing or invalid token',
                content: new OA\JsonContent(ref: '#/components/schemas/Error')
            )
        ]
    )]
    public function putAuthMe() {}
}