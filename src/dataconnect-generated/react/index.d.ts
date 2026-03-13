import { CreateUserData, CreateUserVariables, GetMyRecipesData, AddRecipeData, AddRecipeVariables, GetRecipeDetailsData, GetRecipeDetailsVariables } from '../';
import { UseDataConnectQueryResult, useDataConnectQueryOptions, UseDataConnectMutationResult, useDataConnectMutationOptions} from '@tanstack-query-firebase/react/data-connect';
import { UseQueryResult, UseMutationResult} from '@tanstack/react-query';
import { DataConnect } from 'firebase/data-connect';
import { FirebaseError } from 'firebase/app';


export function useCreateUser(options?: useDataConnectMutationOptions<CreateUserData, FirebaseError, CreateUserVariables>): UseDataConnectMutationResult<CreateUserData, CreateUserVariables>;
export function useCreateUser(dc: DataConnect, options?: useDataConnectMutationOptions<CreateUserData, FirebaseError, CreateUserVariables>): UseDataConnectMutationResult<CreateUserData, CreateUserVariables>;

export function useGetMyRecipes(options?: useDataConnectQueryOptions<GetMyRecipesData>): UseDataConnectQueryResult<GetMyRecipesData, undefined>;
export function useGetMyRecipes(dc: DataConnect, options?: useDataConnectQueryOptions<GetMyRecipesData>): UseDataConnectQueryResult<GetMyRecipesData, undefined>;

export function useAddRecipe(options?: useDataConnectMutationOptions<AddRecipeData, FirebaseError, AddRecipeVariables>): UseDataConnectMutationResult<AddRecipeData, AddRecipeVariables>;
export function useAddRecipe(dc: DataConnect, options?: useDataConnectMutationOptions<AddRecipeData, FirebaseError, AddRecipeVariables>): UseDataConnectMutationResult<AddRecipeData, AddRecipeVariables>;

export function useGetRecipeDetails(vars: GetRecipeDetailsVariables, options?: useDataConnectQueryOptions<GetRecipeDetailsData>): UseDataConnectQueryResult<GetRecipeDetailsData, GetRecipeDetailsVariables>;
export function useGetRecipeDetails(dc: DataConnect, vars: GetRecipeDetailsVariables, options?: useDataConnectQueryOptions<GetRecipeDetailsData>): UseDataConnectQueryResult<GetRecipeDetailsData, GetRecipeDetailsVariables>;
