import { describe, expect, it } from "vitest";
import { requiredActions, trainingProgress, type PreActions } from "@/components/post-preview";

const actions = (overrides: Partial<PreActions> = {}): PreActions => ({
  curtir: false,
  comentar: false,
  compartilhar: false,
  marcar: false,
  seguir: false,
  salvar: false,
  ...overrides,
});

describe("pré-validação", () => {
  it("exige a ação do tipo da tarefa", () => {
    expect(requiredActions("curtir")).toEqual(["curtir"]);
    expect(requiredActions("comentar")).toEqual(["comentar"]);
    expect(requiredActions("compartilhar")).toEqual(["compartilhar"]);
    expect(requiredActions("seguir")).toEqual(["seguir"]);
  });

  it("não bloqueia tarefas sem ação na publicação", () => {
    expect(requiredActions("visitar")).toEqual([]);
  });

  it("conta as seis ações do treino do Instagram", () => {
    expect(trainingProgress(actions())).toEqual({ done: 0, total: 6 });
    expect(trainingProgress(actions({ curtir: true, comentar: true, compartilhar: true, marcar: true, seguir: true, salvar: true }))).toEqual({ done: 6, total: 6 });
  });

  it("não conta ações parciais como treino completo", () => {
    expect(trainingProgress(actions({ curtir: true, salvar: true }))).toEqual({ done: 2, total: 6 });
  });
});
