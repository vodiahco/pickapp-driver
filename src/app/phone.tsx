import { useRouter } from 'expo-router';

import { codeParams, PhoneForm } from '@/components/phone-form';

export default function SignUpPhone() {
  const router = useRouter();
  return (
    <PhoneForm
      title="Your WhatsApp number"
      body="Passengers will call you on this number, so use the one you answer."
      button="Send code on WhatsApp"
      progress={[1, 2]}
      onSubmit={(sent) => router.push({ pathname: '/code', params: codeParams(sent) })}
    />
  );
}
