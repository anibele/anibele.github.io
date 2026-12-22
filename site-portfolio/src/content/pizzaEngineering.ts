export const scenarios = {
  replay: ['send'],
  contention: ['reserve', 'release'],
  access: ['tableA', 'tableB'],
  transaction: ['stage', 'commit', 'fail'],
  preparation: ['pending', 'cooking', 'ready'],
  checkout: ['finish', 'request', 'receive'],
} as const;
export type Scenario = keyof typeof scenarios;
export type Action = (typeof scenarios)[Scenario][number];
export const initial = { phase: 0, ready: false, attempts: 0, message: '' };
export type Model = typeof initial;

// Phases are local to each exercise. No credentials, requests or real orders are involved.
export function advance(
  id: Scenario,
  state: Model,
  action: Action,
  account: 'A' | 'B' = 'A',
): Model {
  function result(message: string, phase = state.phase): Model {
    return { ...state, message, phase };
  }
  switch (id) {
    case 'replay':
      if (action !== 'send' || state.attempts >= 2) return state;
      return {
        ...state,
        attempts: state.attempts + 1,
        message: state.attempts ? 'repeat' : 'first',
      };
    case 'contention':
      if (action === 'reserve' && state.phase === 0) return result('locked', 1);
      if (action === 'release' && state.phase === 1) return result('sold', 2);
      return state;
    case 'access':
      if (action !== 'tableA' && action !== 'tableB') return state;
      return result(action === (account === 'A' ? 'tableA' : 'tableB') ? 'allowed' : 'denied');
    case 'transaction':
      if (action === 'stage' && state.phase === 0) return result('staged', 1);
      if (state.phase === 1 && action === 'commit') return result('committed', 2);
      if (state.phase === 1 && action === 'fail') return result('rolledBack', 3);
      return state;
    case 'preparation': {
      const next = scenarios.preparation.indexOf(action as (typeof scenarios.preparation)[number]);
      if (next < 0) return state;
      if (next === state.phase) return result('unchanged');
      return next < state.phase ? result('invalid') : result('updated', next);
    }
    case 'checkout':
      if (action === 'finish' && !state.ready)
        return { ...state, ready: true, message: 'itemReady' };
      if (action === 'request')
        return state.ready && state.phase === 0 ? result('waiting', 1) : result('cannotRequest');
      if (action === 'receive')
        return state.phase === 1 ? result('paid', 2) : result('cannotReceive');
      return state;
  }
}
