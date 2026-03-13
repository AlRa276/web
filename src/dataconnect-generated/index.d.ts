import { ConnectorConfig, DataConnect, QueryRef, QueryPromise, MutationRef, MutationPromise } from 'firebase/data-connect';

export const connectorConfig: ConnectorConfig;

export type TimestampString = string;
export type UUIDString = string;
export type Int64String = string;
export type DateString = string;




export interface AddRecipeData {
  recipe_insert: Recipe_Key;
}

export interface AddRecipeVariables {
  title: string;
  description: string;
  prepTimeMinutes: number;
  cookTimeMinutes: number;
  servings: number;
  category?: string | null;
  imageUrl?: string | null;
}

export interface CreateUserData {
  user_insert: User_Key;
}

export interface CreateUserVariables {
  displayName: string;
  email?: string | null;
  photoUrl?: string | null;
}

export interface GetMyRecipesData {
  recipes: ({
    id: UUIDString;
    title: string;
    description: string;
    createdAt: TimestampString;
    imageUrl?: string | null;
  } & Recipe_Key)[];
}

export interface GetRecipeDetailsData {
  recipe?: {
    id: UUIDString;
    title: string;
    description: string;
    category?: string | null;
    prepTimeMinutes: number;
    cookTimeMinutes: number;
    servings: number;
    imageUrl?: string | null;
    creator: {
      displayName: string;
    };
      ingredients_on_recipe: ({
        name: string;
        quantity: number;
        unit: string;
      })[];
        steps_on_recipe: ({
          stepNumber: number;
          instruction: string;
          durationMinutes: number;
        })[];
          ratings_on_recipe: ({
            ratingValue: number;
            comment?: string | null;
            user: {
              displayName: string;
            };
          })[];
  } & Recipe_Key;
}

export interface GetRecipeDetailsVariables {
  recipeId: UUIDString;
}

export interface Ingredient_Key {
  id: UUIDString;
  __typename?: 'Ingredient_Key';
}

export interface Rating_Key {
  id: UUIDString;
  __typename?: 'Rating_Key';
}

export interface Recipe_Key {
  id: UUIDString;
  __typename?: 'Recipe_Key';
}

export interface Step_Key {
  id: UUIDString;
  __typename?: 'Step_Key';
}

export interface User_Key {
  id: UUIDString;
  __typename?: 'User_Key';
}

interface CreateUserRef {
  /* Allow users to create refs without passing in DataConnect */
  (vars: CreateUserVariables): MutationRef<CreateUserData, CreateUserVariables>;
  /* Allow users to pass in custom DataConnect instances */
  (dc: DataConnect, vars: CreateUserVariables): MutationRef<CreateUserData, CreateUserVariables>;
  operationName: string;
}
export const createUserRef: CreateUserRef;

export function createUser(vars: CreateUserVariables): MutationPromise<CreateUserData, CreateUserVariables>;
export function createUser(dc: DataConnect, vars: CreateUserVariables): MutationPromise<CreateUserData, CreateUserVariables>;

interface GetMyRecipesRef {
  /* Allow users to create refs without passing in DataConnect */
  (): QueryRef<GetMyRecipesData, undefined>;
  /* Allow users to pass in custom DataConnect instances */
  (dc: DataConnect): QueryRef<GetMyRecipesData, undefined>;
  operationName: string;
}
export const getMyRecipesRef: GetMyRecipesRef;

export function getMyRecipes(): QueryPromise<GetMyRecipesData, undefined>;
export function getMyRecipes(dc: DataConnect): QueryPromise<GetMyRecipesData, undefined>;

interface AddRecipeRef {
  /* Allow users to create refs without passing in DataConnect */
  (vars: AddRecipeVariables): MutationRef<AddRecipeData, AddRecipeVariables>;
  /* Allow users to pass in custom DataConnect instances */
  (dc: DataConnect, vars: AddRecipeVariables): MutationRef<AddRecipeData, AddRecipeVariables>;
  operationName: string;
}
export const addRecipeRef: AddRecipeRef;

export function addRecipe(vars: AddRecipeVariables): MutationPromise<AddRecipeData, AddRecipeVariables>;
export function addRecipe(dc: DataConnect, vars: AddRecipeVariables): MutationPromise<AddRecipeData, AddRecipeVariables>;

interface GetRecipeDetailsRef {
  /* Allow users to create refs without passing in DataConnect */
  (vars: GetRecipeDetailsVariables): QueryRef<GetRecipeDetailsData, GetRecipeDetailsVariables>;
  /* Allow users to pass in custom DataConnect instances */
  (dc: DataConnect, vars: GetRecipeDetailsVariables): QueryRef<GetRecipeDetailsData, GetRecipeDetailsVariables>;
  operationName: string;
}
export const getRecipeDetailsRef: GetRecipeDetailsRef;

export function getRecipeDetails(vars: GetRecipeDetailsVariables): QueryPromise<GetRecipeDetailsData, GetRecipeDetailsVariables>;
export function getRecipeDetails(dc: DataConnect, vars: GetRecipeDetailsVariables): QueryPromise<GetRecipeDetailsData, GetRecipeDetailsVariables>;

