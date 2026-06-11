import { redirect } from 'next/navigation';

export default function DocumentsRedirectPage() {
  redirect('/tasks?view=documents');
}
