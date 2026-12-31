import { useRouter } from 'expo-router';

import { codeParams, PhoneForm } from '@/components/phone-form';
import { Button } from '@/components/ui';

export default function LogIn() {
  const router = useRouter();
  return (
    <PhoneForm
      title="Log in"
      body="Enter the WhatsApp number passengers call you on."
      button="Log in with WhatsApp"
      onSubmit={(sent) => router.push({ pathname: '/code', params: { account: 'existing', ...codeParams(sent) } })}>
      <Button title="New to PickApp? Sign up" variant="text" onPress={() => router.replace('/signup')} />
    </PhoneForm>
  );
}
