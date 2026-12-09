'use client';

import { useParams } from 'next/navigation';
import { ProductForm } from '@/components/product-form';

export default function AdminEditProductPage() {
  const params = useParams<{ id: string }>();
  return <ProductForm mode="edit" productId={params.id} />;
}
