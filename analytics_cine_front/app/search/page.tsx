import { SemanticSearch } from '../SemanticSearch';
import { PageHeader } from '../_ui/PageHeader';

export default function SearchPage() {
  return (
    <div>
      <PageHeader
        index="06 · search"
        title="Busca semântica."
        caption={
          <>
            Procura mensagens parecidas com o texto digitado. Usa embeddings (Voyage)
            +{' '}
            <code className="font-mono text-[12px] text-ink-2">pgvector</code>. Requer{' '}
            <code className="font-mono text-[12px] text-ink-2">VOYAGE_API_KEY</code>{' '}
            configurado no backend.
          </>
        }
      />
      <div className="max-w-3xl">
        <SemanticSearch />
      </div>
    </div>
  );
}
