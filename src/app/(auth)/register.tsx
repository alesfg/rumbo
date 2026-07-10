import { Link, router } from 'expo-router';
import { useState } from 'react';
import { KeyboardAvoidingView, Platform, Pressable, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { AuthLogo } from '@/components/rumbo/auth-logo';
import { useAuthStore } from '@/store/authStore';

export default function RegisterScreen() {
  const signUp = useAuthStore((s) => s.signUp);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const passwordsMatch = password.length > 0 && password === confirmPassword;
  const canSubmit = email.trim().length > 0 && password.length >= 6 && passwordsMatch && !loading;

  const onSubmit = async () => {
    setError(null);
    setInfo(null);
    setLoading(true);
    try {
      const { needsEmailConfirmation } = await signUp(email.trim(), password);
      if (needsEmailConfirmation) {
        setInfo('Te hemos mandado un email de confirmación. Confírmalo y vuelve para iniciar sesión.');
      } else {
        router.replace('/inicio');
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : 'No se pudo crear la cuenta.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView className="flex-1 bg-rumbo-bg">
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} className="flex-1 justify-center px-6">
        <AuthLogo />
        <Text className="mb-1 font-display-bold text-[28px] text-rumbo-text">Crea tu cuenta</Text>
        <Text className="mb-8 font-body-semibold text-sm text-rumbo-textSecondary">Para que tu progreso no se pierda</Text>

        <Text className="mb-2 font-body-semibold text-sm text-rumbo-text">Email</Text>
        <TextInput
          value={email}
          onChangeText={setEmail}
          autoCapitalize="none"
          autoComplete="email"
          keyboardType="email-address"
          placeholder="tú@email.com"
          placeholderTextColor="#B7A688"
          className="mb-4 rounded-[14px] border-[1.5px] border-rumbo-border bg-rumbo-surface px-4 py-3 font-body text-[15px] text-rumbo-text"
        />

        <Text className="mb-2 font-body-semibold text-sm text-rumbo-text">Contraseña</Text>
        <TextInput
          value={password}
          onChangeText={setPassword}
          secureTextEntry
          autoComplete="password-new"
          placeholder="Mínimo 6 caracteres"
          placeholderTextColor="#B7A688"
          className="mb-4 rounded-[14px] border-[1.5px] border-rumbo-border bg-rumbo-surface px-4 py-3 font-body text-[15px] text-rumbo-text"
        />

        <Text className="mb-2 font-body-semibold text-sm text-rumbo-text">Repite la contraseña</Text>
        <TextInput
          value={confirmPassword}
          onChangeText={setConfirmPassword}
          secureTextEntry
          placeholder="••••••••"
          placeholderTextColor="#B7A688"
          className="mb-2 rounded-[14px] border-[1.5px] border-rumbo-border bg-rumbo-surface px-4 py-3 font-body text-[15px] text-rumbo-text"
        />

        {error && <Text className="mb-2 font-body-semibold text-[13px] text-[#B4695D]">{error}</Text>}
        {info && <Text className="mb-2 font-body-semibold text-[13px] text-rumbo-green-sel">{info}</Text>}

        <Pressable
          onPress={onSubmit}
          disabled={!canSubmit}
          style={{ backgroundColor: canSubmit ? '#E8703A' : '#EEDFC8', borderRadius: 16, paddingVertical: 15 }}
          className="mt-4">
          <Text style={{ color: canSubmit ? '#fff' : '#B7A688' }} className="text-center font-display-bold text-base">
            {loading ? 'Creando…' : 'Crear cuenta'}
          </Text>
        </Pressable>

        <View className="mt-6 flex-row justify-center gap-1">
          <Text className="font-body text-sm text-rumbo-textSecondary">¿Ya tienes cuenta?</Text>
          <Link href="/login">
            <Text className="font-body-bold text-sm text-rumbo-orangeDark">Inicia sesión</Text>
          </Link>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
