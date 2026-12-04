import { describe, it, expect } from "vitest";
import { requiredActions } from "@/components/post-preview";
describe("pré-validação", () => {
  it("exige a ação do tipo da tarefa", () => {
    expect(requiredActions("curtir")).toEqual(["curtir"]);
    expect(requiredActions("comentar")).toEqual(["comentar"]);
    expect(requiredActions("compartilhar")).toEqual(["compartilhar"]);
    expect(requiredActions("seguir")).toEqual(["seguir"]);
  });
  it("não bloqueia tarefas sem ação na publicação", () => { expect(requiredActions("visitar")).toEqual([]); });
});
