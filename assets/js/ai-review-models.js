// This fixed document in the admin-only AI usage collection is separate from daily counters.
export const modelPreferencePath = 'aiReviewUsage/model';
export const defaultModelId = 'gpt-6.2-sol';
export const reviewModels = [
  {id: 'gpt-6.2-sol', label: 'GPT-6.2 Sol', effort: 'low'},
  {id: 'gpt-6-luna', label: 'GPT-6 Luna', effort: 'none'},
  {id: 'gpt-5.4-mini', label: 'GPT-5.4 mini', effort: 'none'},
  {id: 'gpt-6.2-astra', label: 'GPT-6.2 Astra', effort: 'low'},
];

export function findReviewModel(id) {
  return reviewModels.find(model => model.id === id);
}
