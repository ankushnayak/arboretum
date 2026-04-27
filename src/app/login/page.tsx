import { LoginForm } from '@/app/login/LoginForm'

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string }>
}) {
  const params = await searchParams
  return (
    <div className="page-shell">
      <LoginForm next={params.next ?? '/admin'} />
    </div>
  )
}
