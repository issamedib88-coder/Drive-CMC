<?php
namespace App\Http\Middleware;
use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;
class EnsureRole
{
    public function handle(Request $request, Closure $next, string ...$roles): Response
    {
        $user = $request->user();
        if (!$user || $user->status !== 'Actif') return response()->json(['message'=>'Compte inactif ou non autorisé.'], 403);
        if (!in_array($user->role, $roles, true)) return response()->json(['message'=>'Vous n’avez pas la permission nécessaire.'], 403);
        return $next($request);
    }
}
