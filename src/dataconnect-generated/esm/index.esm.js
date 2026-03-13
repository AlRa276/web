import { queryRef, executeQuery, mutationRef, executeMutation, validateArgs } from 'firebase/data-connect';

export const connectorConfig = {
  connector: 'example',
  service: 'amam',
  location: 'us-east4'
};

export const createUserRef = (dcOrVars, vars) => {
  const { dc: dcInstance, vars: inputVars} = validateArgs(connectorConfig, dcOrVars, vars, true);
  dcInstance._useGeneratedSdk();
  return mutationRef(dcInstance, 'CreateUser', inputVars);
}
createUserRef.operationName = 'CreateUser';

export function createUser(dcOrVars, vars) {
  return executeMutation(createUserRef(dcOrVars, vars));
}

export const getMyRecipesRef = (dc) => {
  const { dc: dcInstance} = validateArgs(connectorConfig, dc, undefined);
  dcInstance._useGeneratedSdk();
  return queryRef(dcInstance, 'GetMyRecipes');
}
getMyRecipesRef.operationName = 'GetMyRecipes';

export function getMyRecipes(dc) {
  return executeQuery(getMyRecipesRef(dc));
}

export const addRecipeRef = (dcOrVars, vars) => {
  const { dc: dcInstance, vars: inputVars} = validateArgs(connectorConfig, dcOrVars, vars, true);
  dcInstance._useGeneratedSdk();
  return mutationRef(dcInstance, 'AddRecipe', inputVars);
}
addRecipeRef.operationName = 'AddRecipe';

export function addRecipe(dcOrVars, vars) {
  return executeMutation(addRecipeRef(dcOrVars, vars));
}

export const getRecipeDetailsRef = (dcOrVars, vars) => {
  const { dc: dcInstance, vars: inputVars} = validateArgs(connectorConfig, dcOrVars, vars, true);
  dcInstance._useGeneratedSdk();
  return queryRef(dcInstance, 'GetRecipeDetails', inputVars);
}
getRecipeDetailsRef.operationName = 'GetRecipeDetails';

export function getRecipeDetails(dcOrVars, vars) {
  return executeQuery(getRecipeDetailsRef(dcOrVars, vars));
}

