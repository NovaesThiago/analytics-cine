'use client';

import { SemanticSearch } from '../SemanticSearch';

export default function SearchPage() {
  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      <h1 className="text-2xl font-bold">Busca Semântica</h1>
      <p className="text-gray-500 text-sm">
        Procura mensagens parecidas com o que você escrever. Usa embeddings (Voyage)
        + pgvector. Requer <code>VOYAGE_API_KEY</code> configurado no backend.
      </p>
      <SemanticSearch />
    </div>
  );
}
