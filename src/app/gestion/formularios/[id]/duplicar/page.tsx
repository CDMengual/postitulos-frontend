import EditorFormulario from "@/features/formularios/components/gestion/EditorFormulario";

export default async function DuplicarFormularioPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <EditorFormulario id={id} copia />;
}
