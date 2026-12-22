<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Mail;
use Illuminate\Support\Str;
use Illuminate\Validation\ValidationException;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\Password;

class AuthController extends Controller
{
    private function checkInstitutionalDomain(string $email): void
    {
        $allowed = array_filter(array_map(fn($d) => strtolower(trim($d)), explode(',', (string) env('CMC_ALLOWED_EMAIL_DOMAINS', ''))));
        if (!$allowed) throw ValidationException::withMessages(['email' => ['Le domaine e-mail institutionnel doit d’abord être configuré par l’établissement dans CMC_ALLOWED_EMAIL_DOMAINS.']]);
        $domain = strtolower(substr(strrchr($email, '@') ?: '', 1));
        if (!in_array($domain, $allowed, true)) throw ValidationException::withMessages(['email' => ['Cette adresse ne correspond pas à un domaine institutionnel autorisé.']]);
    }
    public function register(Request $request)
    {
        $data = $request->validate(['name' => 'required|string|max:120', 'email' => 'required|email:rfc,dns|max:190|unique:users,email', 'phone' => 'nullable|string|max:30', 'password' => 'required|string|min:8|confirmed', 'role' => 'required|in:Conducteur,Passager']);
        $this->checkInstitutionalDomain($data['email']);
        $user = User::create([...$data, 'status' => 'Actif']);
        $code = (string) random_int(100000, 999999);
        DB::table('email_verification_codes')->where('user_id', $user->id)->delete();
        DB::table('email_verification_codes')->insert(['user_id' => $user->id, 'code_hash' => Hash::make($code), 'expires_at' => now()->addMinutes(10), 'created_at' => now(), 'updated_at' => now()]);
        Mail::raw("Votre code de vérification Drive2CMC est : {$code}. Il expire dans 10 minutes.", fn($m) => $m->to($user->email)->subject('Vérification de votre compte Drive2CMC'));
        return response()->json(['message' => 'Compte créé. Un code de vérification a été envoyé à votre adresse.', 'user' => $this->userData($user)], 201);
    }
    public function verifyEmail(Request $request)
    {
        $data = $request->validate(['email' => 'required|email', 'code' => 'required|digits:6']);
        $user = User::where('email', $data['email'])->firstOrFail();
        if ($user->email_verified_at) return response()->json(['message' => 'Adresse déjà vérifiée.']);
        $record = DB::table('email_verification_codes')->where('user_id', $user->id)->latest('id')->first();
        if (!$record || Carbon::parse($record->expires_at)->isPast() || !Hash::check($data['code'], $record->code_hash)) throw ValidationException::withMessages(['code' => ['Code invalide ou expiré.']]);
        $user->forceFill(['email_verified_at' => now()])->save();
        DB::table('email_verification_codes')->where('user_id', $user->id)->delete();
        return response()->json(['message' => 'Adresse e-mail vérifiée.', 'user' => $this->userData($user)]);
    }

    public function resendVerification(Request $request)
    {
        $data = $request->validate([
            'email' => 'required|email'
        ]);

        $user = User::where('email', $data['email'])->firstOrFail();

        if ($user->email_verified_at) {
            return response()->json([
                'message' => 'Adresse déjà vérifiée.'
            ]);
        }

        $code = (string) random_int(100000, 999999);

        DB::table('email_verification_codes')
            ->where('user_id', $user->id)
            ->delete();

        DB::table('email_verification_codes')->insert([
            'user_id' => $user->id,
            'code_hash' => Hash::make($code),
            'expires_at' => now()->addMinutes(10),
            'created_at' => now(),
            'updated_at' => now()
        ]);

        Mail::raw(
            "Votre nouveau code Drive2CMC est : {$code}. Il expire dans 10 minutes.",
            fn($m) => $m->to($user->email)->subject('Nouveau code de vérification')
        );

        return response()->json([
            'message' => 'Un nouveau code a été envoyé.'
        ]);
    }

    public function resendCode(Request $request)
    {
        $data = $request->validate(['email' => 'required|email']);
        $user = User::where('email', $data['email'])->firstOrFail();
        if ($user->email_verified_at) return response()->json(['message' => 'Adresse déjà vérifiée.']);
        $code = (string)random_int(100000, 999999);
        DB::table('email_verification_codes')->where('user_id', $user->id)->delete();
        DB::table('email_verification_codes')->insert(['user_id' => $user->id, 'code_hash' => Hash::make($code), 'expires_at' => now()->addMinutes(10), 'created_at' => now(), 'updated_at' => now()]);
        Mail::raw("Votre nouveau code Drive2CMC : {$code}. Il expire dans 10 minutes.", fn($m) => $m->to($user->email)->subject('Nouveau code Drive2CMC'));
        return response()->json(['message' => 'Un nouveau code a été envoyé.']);
    }
    public function login(Request $request)
    {
        $data = $request->validate(['email' => 'required|email', 'password' => 'required|string']);
        $user = User::where('email', $data['email'])->first();
        if (!$user || !Hash::check($data['password'], $user->password)) throw ValidationException::withMessages(['email' => ['Identifiants incorrects.']]);
        if (!$user->email_verified_at) throw ValidationException::withMessages(['email' => ['Veuillez vérifier votre adresse e-mail avant de vous connecter.']]);
        if ($user->status !== 'Actif') return response()->json(['message' => 'Ce compte est désactivé.'], 403);
        $token = $user->createToken('drive2cmc-react')->plainTextToken;
        return response()->json(['message' => 'Connexion réussie.', 'token' => $token, 'user' => $this->userData($user)]);
    }
    public function forgotPassword(Request $request)
    {
        $request->validate(['email' => 'required|email']);
        $status = Password::sendResetLink($request->only('email'));
        return $status === Password::RESET_LINK_SENT ? response()->json(['message' => 'Un lien de réinitialisation a été envoyé si le compte existe.']) : response()->json(['message' => 'Impossible d’envoyer le lien pour le moment.'], 422);
    }
    public function resetPassword(Request $request)
    {
        $data = $request->validate(['email' => 'required|email', 'token' => 'required|string', 'password' => 'required|string|min:8|confirmed']);
        $status = Password::reset($data, function (User $user, string $password) {
            $user->forceFill(['password' => Hash::make($password)])->save();
            $user->tokens()->delete();
        });
        return $status === Password::PASSWORD_RESET ? response()->json(['message' => 'Mot de passe réinitialisé.']) : response()->json(['message' => 'Lien invalide ou expiré.'], 422);
    }
    public function me(Request $request)
    {
        return response()->json(['user' => $this->userData($request->user())]);
    }
    public function logout(Request $request)
    {
        $request->user()->currentAccessToken()?->delete();
        return response()->json(['message' => 'Déconnexion réussie.']);
    }
    private function userData(User $u): array
    {
        return ['id' => $u->id, 'name' => $u->name, 'email' => $u->email, 'phone' => $u->phone, 'role' => $u->role, 'status' => $u->status, 'emailVerified' => (bool)$u->email_verified_at];
    }
}
