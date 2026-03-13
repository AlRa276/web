const { queryRef, executeQuery, mutationRef, executeMutation, validateArgs } = require('firebase/data-connect');

const connectorConfig = {
  connector: 'example',
  service: 'amam',
  location: 'us-east4'
};
exports.connectorConfig = connectorConfig;

const createUserRef = (dcOrVars, vars) => {
  const { dc: dcInstance, vars: inputVars} = validateArgs(connectorConfig, dcOrVars, vars, true);
  dcInstance._useGeneratedSdk();
  return mutationRef(dcInstance, 'CreateUser', inputVars);
}
createUserRef.operationName = 'CreateUser';
exports.createUserRef = createUserRef;

exports.createUser = function createUser(dcOrVars, vars) {
  return executeMutation(createUserRef(dcOrVars, vars));
};

const getMyRecipesRef = (dc) => {
  const { dc: dcInstance} = validateArgs(connectorConfig, dc, undefined);
  dcInstance._useGeneratedSdk();
  return queryRef(dcInstance, 'GetMyRecipes');
}
getMyRecipesRef.operationName = 'GetMyRecipes';
exports.getMyRecipesRef = getMyRecipesRef;

exports.getMyRecipes = function getMyRecipes(dc) {
  return executeQuery(getMyRecipesRef(dc));
};

const addRecipeRef = (dcOrVars, vars) => {
  const { dc: dcInstance, vars: inputVars} = validateArgs(connectorConfig, dcOrVars, vars, true);
  dcInstance._useGeneratedSdk();
  return mutationRef(dcInstance, 'AddRecipe', inputVars);
}
addRecipeRef.operationName = 'AddRecipe';
exports.addRecipeRef = addRecipeRef;

exports.addRecipe = function addRecipe(dcOrVars, vars) {
  return executeMutation(addRecipeRef(dcOrVars, vars));
};

const getRecipeDetailsRef = (dcOrVars, vars) => {
  const { dc: dcInstance, vars: inputVars} = validateArgs(connectorConfig, dcOrVars, vars, true);
  dcInstance._useGeneratedSdk();
  return queryRef(dcInstance, 'GetRecipeDetails', inputVars);
}
getRecipeDetailsRef.operationName = 'GetRecipeDetails';
exports.getRecipeDetailsRef = getRecipeDetailsRef;

exports.getRecipeDetails = function getRecipeDetails(dcOrVars, vars) {
  return executeQuery(getRecipeDetailsRef(dcOrVars, vars));
};
