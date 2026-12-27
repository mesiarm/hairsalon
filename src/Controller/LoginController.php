<?php

namespace App\Controller;

use Symfony\Bundle\FrameworkBundle\Controller\AbstractController;
use Symfony\Component\HttpFoundation\JsonResponse;
use Symfony\Component\Routing\Attribute\Route;

class LoginController extends AbstractController
{
    /**
     * POST is handled by TokenAuthenticator first, GET returns the current user (or null).
     */
    #[Route('/login', name: 'login', methods: ['GET', 'POST'])]
    public function login(): JsonResponse
    {
        return $this->json(['email' => $this->getUser()?->getUserIdentifier()]);
    }

    #[Route('/logout', name: 'logout', methods: ['POST'])]
    public function logout(): never
    {
        throw new \LogicException('Intercepted by the logout key of the firewall.');
    }
}
