export const historyReducer = (state, action) => {
    switch (action.type) {
      case 'ADD_ELEMENT':
        return {
          past: [...state.past, state.present],
          present: [...state.present, action.element],
          future: []
        };
      case 'UPDATE_ELEMENT':
        return {
          past: [...state.past, state.present],
          present: state.present.map(el => 
            el.id === action.elementId ? { ...el, ...action.updates } : el
          ),
          future: []
        };
      case 'DELETE_ELEMENT':
        return {
          past: [...state.past, state.present],
          present: state.present.filter(el => el.id !== action.elementId),
          future: []
        };
      case 'UNDO':
        if (state.past.length === 0) return state;
        return {
          past: state.past.slice(0, -1),
          present: state.past[state.past.length - 1],
          future: [state.present, ...state.future]
        };
      case 'REDO':
        if (state.future.length === 0) return state;
        return {
          past: [...state.past, state.present],
          present: state.future[0],
          future: state.future.slice(1)
        };
      default:
        return state;
    }
  };