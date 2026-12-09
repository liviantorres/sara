// Prazos da Resolução nº 14/CEPE/UFC: padrão = prazo do PPC; máximo = padrão + 50%.
// CC e SI: 8 e 12 semestres. Engenharias (EA, EC, EM): 10 e 15 semestres.
// O curso é identificado pela sigla, e não pelo id, porque o id depende
// da ordem em que os cursos foram inseridos no banco.
// Mantenha estes valores iguais aos de backend/app/infrastructure/repositories/aluno_repository.py.
const SIGLAS_ENGENHARIAS = ["EA", "EC", "EM"];

export function prazosDoCurso(cursoId, cursos = []) {
    const curso = cursos.find((c) => String(c.id) === String(cursoId));
    const engenharia = Boolean(curso && SIGLAS_ENGENHARIAS.includes(curso.sigla));
    return engenharia ? { padrao: 10, maximo: 15 } : { padrao: 8, maximo: 12 };
}

// Indicadores da PROGRAD/UFC, como operacionalizados por Silva (2026), em grupos excludentes:
// TR1 = acima do prazo padrão, sem ter passado do prazo máximo; TR2 = acima do prazo máximo.
// Retido pelo tempo = TR1 ou TR2.
export function classificarRetencao(aluno, cursos = []) {
    if (aluno.formado) return null;
    const { padrao, maximo } = prazosDoCurso(aluno.curso_id, cursos);
    const semestre = Number(aluno.semestre_atual);
    if (semestre > maximo) return "TR2";
    if (semestre > padrao) return "TR1";
    return null;
}

export function isRetidoPeloTempo(aluno, cursos = []) {
    return classificarRetencao(aluno, cursos) !== null;
}
