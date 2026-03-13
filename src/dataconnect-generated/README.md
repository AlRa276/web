# Generated TypeScript README
This README will guide you through the process of using the generated JavaScript SDK package for the connector `example`. It will also provide examples on how to use your generated SDK to call your Data Connect queries and mutations.

**If you're looking for the `React README`, you can find it at [`dataconnect-generated/react/README.md`](./react/README.md)**

***NOTE:** This README is generated alongside the generated SDK. If you make changes to this file, they will be overwritten when the SDK is regenerated.*

# Table of Contents
- [**Overview**](#generated-javascript-readme)
- [**Accessing the connector**](#accessing-the-connector)
  - [*Connecting to the local Emulator*](#connecting-to-the-local-emulator)
- [**Queries**](#queries)
  - [*GetMyRecipes*](#getmyrecipes)
  - [*GetRecipeDetails*](#getrecipedetails)
- [**Mutations**](#mutations)
  - [*CreateUser*](#createuser)
  - [*AddRecipe*](#addrecipe)

# Accessing the connector
A connector is a collection of Queries and Mutations. One SDK is generated for each connector - this SDK is generated for the connector `example`. You can find more information about connectors in the [Data Connect documentation](https://firebase.google.com/docs/data-connect#how-does).

You can use this generated SDK by importing from the package `@dataconnect/generated` as shown below. Both CommonJS and ESM imports are supported.

You can also follow the instructions from the [Data Connect documentation](https://firebase.google.com/docs/data-connect/web-sdk#set-client).

```typescript
import { getDataConnect } from 'firebase/data-connect';
import { connectorConfig } from '@dataconnect/generated';

const dataConnect = getDataConnect(connectorConfig);
```

## Connecting to the local Emulator
By default, the connector will connect to the production service.

To connect to the emulator, you can use the following code.
You can also follow the emulator instructions from the [Data Connect documentation](https://firebase.google.com/docs/data-connect/web-sdk#instrument-clients).

```typescript
import { connectDataConnectEmulator, getDataConnect } from 'firebase/data-connect';
import { connectorConfig } from '@dataconnect/generated';

const dataConnect = getDataConnect(connectorConfig);
connectDataConnectEmulator(dataConnect, 'localhost', 9399);
```

After it's initialized, you can call your Data Connect [queries](#queries) and [mutations](#mutations) from your generated SDK.

# Queries

There are two ways to execute a Data Connect Query using the generated Web SDK:
- Using a Query Reference function, which returns a `QueryRef`
  - The `QueryRef` can be used as an argument to `executeQuery()`, which will execute the Query and return a `QueryPromise`
- Using an action shortcut function, which returns a `QueryPromise`
  - Calling the action shortcut function will execute the Query and return a `QueryPromise`

The following is true for both the action shortcut function and the `QueryRef` function:
- The `QueryPromise` returned will resolve to the result of the Query once it has finished executing
- If the Query accepts arguments, both the action shortcut function and the `QueryRef` function accept a single argument: an object that contains all the required variables (and the optional variables) for the Query
- Both functions can be called with or without passing in a `DataConnect` instance as an argument. If no `DataConnect` argument is passed in, then the generated SDK will call `getDataConnect(connectorConfig)` behind the scenes for you.

Below are examples of how to use the `example` connector's generated functions to execute each query. You can also follow the examples from the [Data Connect documentation](https://firebase.google.com/docs/data-connect/web-sdk#using-queries).

## GetMyRecipes
You can execute the `GetMyRecipes` query using the following action shortcut function, or by calling `executeQuery()` after calling the following `QueryRef` function, both of which are defined in [dataconnect-generated/index.d.ts](./index.d.ts):
```typescript
getMyRecipes(): QueryPromise<GetMyRecipesData, undefined>;

interface GetMyRecipesRef {
  ...
  /* Allow users to create refs without passing in DataConnect */
  (): QueryRef<GetMyRecipesData, undefined>;
}
export const getMyRecipesRef: GetMyRecipesRef;
```
You can also pass in a `DataConnect` instance to the action shortcut function or `QueryRef` function.
```typescript
getMyRecipes(dc: DataConnect): QueryPromise<GetMyRecipesData, undefined>;

interface GetMyRecipesRef {
  ...
  (dc: DataConnect): QueryRef<GetMyRecipesData, undefined>;
}
export const getMyRecipesRef: GetMyRecipesRef;
```

If you need the name of the operation without creating a ref, you can retrieve the operation name by calling the `operationName` property on the getMyRecipesRef:
```typescript
const name = getMyRecipesRef.operationName;
console.log(name);
```

### Variables
The `GetMyRecipes` query has no variables.
### Return Type
Recall that executing the `GetMyRecipes` query returns a `QueryPromise` that resolves to an object with a `data` property.

The `data` property is an object of type `GetMyRecipesData`, which is defined in [dataconnect-generated/index.d.ts](./index.d.ts). It has the following fields:
```typescript
export interface GetMyRecipesData {
  recipes: ({
    id: UUIDString;
    title: string;
    description: string;
    createdAt: TimestampString;
    imageUrl?: string | null;
  } & Recipe_Key)[];
}
```
### Using `GetMyRecipes`'s action shortcut function

```typescript
import { getDataConnect } from 'firebase/data-connect';
import { connectorConfig, getMyRecipes } from '@dataconnect/generated';


// Call the `getMyRecipes()` function to execute the query.
// You can use the `await` keyword to wait for the promise to resolve.
const { data } = await getMyRecipes();

// You can also pass in a `DataConnect` instance to the action shortcut function.
const dataConnect = getDataConnect(connectorConfig);
const { data } = await getMyRecipes(dataConnect);

console.log(data.recipes);

// Or, you can use the `Promise` API.
getMyRecipes().then((response) => {
  const data = response.data;
  console.log(data.recipes);
});
```

### Using `GetMyRecipes`'s `QueryRef` function

```typescript
import { getDataConnect, executeQuery } from 'firebase/data-connect';
import { connectorConfig, getMyRecipesRef } from '@dataconnect/generated';


// Call the `getMyRecipesRef()` function to get a reference to the query.
const ref = getMyRecipesRef();

// You can also pass in a `DataConnect` instance to the `QueryRef` function.
const dataConnect = getDataConnect(connectorConfig);
const ref = getMyRecipesRef(dataConnect);

// Call `executeQuery()` on the reference to execute the query.
// You can use the `await` keyword to wait for the promise to resolve.
const { data } = await executeQuery(ref);

console.log(data.recipes);

// Or, you can use the `Promise` API.
executeQuery(ref).then((response) => {
  const data = response.data;
  console.log(data.recipes);
});
```

## GetRecipeDetails
You can execute the `GetRecipeDetails` query using the following action shortcut function, or by calling `executeQuery()` after calling the following `QueryRef` function, both of which are defined in [dataconnect-generated/index.d.ts](./index.d.ts):
```typescript
getRecipeDetails(vars: GetRecipeDetailsVariables): QueryPromise<GetRecipeDetailsData, GetRecipeDetailsVariables>;

interface GetRecipeDetailsRef {
  ...
  /* Allow users to create refs without passing in DataConnect */
  (vars: GetRecipeDetailsVariables): QueryRef<GetRecipeDetailsData, GetRecipeDetailsVariables>;
}
export const getRecipeDetailsRef: GetRecipeDetailsRef;
```
You can also pass in a `DataConnect` instance to the action shortcut function or `QueryRef` function.
```typescript
getRecipeDetails(dc: DataConnect, vars: GetRecipeDetailsVariables): QueryPromise<GetRecipeDetailsData, GetRecipeDetailsVariables>;

interface GetRecipeDetailsRef {
  ...
  (dc: DataConnect, vars: GetRecipeDetailsVariables): QueryRef<GetRecipeDetailsData, GetRecipeDetailsVariables>;
}
export const getRecipeDetailsRef: GetRecipeDetailsRef;
```

If you need the name of the operation without creating a ref, you can retrieve the operation name by calling the `operationName` property on the getRecipeDetailsRef:
```typescript
const name = getRecipeDetailsRef.operationName;
console.log(name);
```

### Variables
The `GetRecipeDetails` query requires an argument of type `GetRecipeDetailsVariables`, which is defined in [dataconnect-generated/index.d.ts](./index.d.ts). It has the following fields:

```typescript
export interface GetRecipeDetailsVariables {
  recipeId: UUIDString;
}
```
### Return Type
Recall that executing the `GetRecipeDetails` query returns a `QueryPromise` that resolves to an object with a `data` property.

The `data` property is an object of type `GetRecipeDetailsData`, which is defined in [dataconnect-generated/index.d.ts](./index.d.ts). It has the following fields:
```typescript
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
```
### Using `GetRecipeDetails`'s action shortcut function

```typescript
import { getDataConnect } from 'firebase/data-connect';
import { connectorConfig, getRecipeDetails, GetRecipeDetailsVariables } from '@dataconnect/generated';

// The `GetRecipeDetails` query requires an argument of type `GetRecipeDetailsVariables`:
const getRecipeDetailsVars: GetRecipeDetailsVariables = {
  recipeId: ..., 
};

// Call the `getRecipeDetails()` function to execute the query.
// You can use the `await` keyword to wait for the promise to resolve.
const { data } = await getRecipeDetails(getRecipeDetailsVars);
// Variables can be defined inline as well.
const { data } = await getRecipeDetails({ recipeId: ..., });

// You can also pass in a `DataConnect` instance to the action shortcut function.
const dataConnect = getDataConnect(connectorConfig);
const { data } = await getRecipeDetails(dataConnect, getRecipeDetailsVars);

console.log(data.recipe);

// Or, you can use the `Promise` API.
getRecipeDetails(getRecipeDetailsVars).then((response) => {
  const data = response.data;
  console.log(data.recipe);
});
```

### Using `GetRecipeDetails`'s `QueryRef` function

```typescript
import { getDataConnect, executeQuery } from 'firebase/data-connect';
import { connectorConfig, getRecipeDetailsRef, GetRecipeDetailsVariables } from '@dataconnect/generated';

// The `GetRecipeDetails` query requires an argument of type `GetRecipeDetailsVariables`:
const getRecipeDetailsVars: GetRecipeDetailsVariables = {
  recipeId: ..., 
};

// Call the `getRecipeDetailsRef()` function to get a reference to the query.
const ref = getRecipeDetailsRef(getRecipeDetailsVars);
// Variables can be defined inline as well.
const ref = getRecipeDetailsRef({ recipeId: ..., });

// You can also pass in a `DataConnect` instance to the `QueryRef` function.
const dataConnect = getDataConnect(connectorConfig);
const ref = getRecipeDetailsRef(dataConnect, getRecipeDetailsVars);

// Call `executeQuery()` on the reference to execute the query.
// You can use the `await` keyword to wait for the promise to resolve.
const { data } = await executeQuery(ref);

console.log(data.recipe);

// Or, you can use the `Promise` API.
executeQuery(ref).then((response) => {
  const data = response.data;
  console.log(data.recipe);
});
```

# Mutations

There are two ways to execute a Data Connect Mutation using the generated Web SDK:
- Using a Mutation Reference function, which returns a `MutationRef`
  - The `MutationRef` can be used as an argument to `executeMutation()`, which will execute the Mutation and return a `MutationPromise`
- Using an action shortcut function, which returns a `MutationPromise`
  - Calling the action shortcut function will execute the Mutation and return a `MutationPromise`

The following is true for both the action shortcut function and the `MutationRef` function:
- The `MutationPromise` returned will resolve to the result of the Mutation once it has finished executing
- If the Mutation accepts arguments, both the action shortcut function and the `MutationRef` function accept a single argument: an object that contains all the required variables (and the optional variables) for the Mutation
- Both functions can be called with or without passing in a `DataConnect` instance as an argument. If no `DataConnect` argument is passed in, then the generated SDK will call `getDataConnect(connectorConfig)` behind the scenes for you.

Below are examples of how to use the `example` connector's generated functions to execute each mutation. You can also follow the examples from the [Data Connect documentation](https://firebase.google.com/docs/data-connect/web-sdk#using-mutations).

## CreateUser
You can execute the `CreateUser` mutation using the following action shortcut function, or by calling `executeMutation()` after calling the following `MutationRef` function, both of which are defined in [dataconnect-generated/index.d.ts](./index.d.ts):
```typescript
createUser(vars: CreateUserVariables): MutationPromise<CreateUserData, CreateUserVariables>;

interface CreateUserRef {
  ...
  /* Allow users to create refs without passing in DataConnect */
  (vars: CreateUserVariables): MutationRef<CreateUserData, CreateUserVariables>;
}
export const createUserRef: CreateUserRef;
```
You can also pass in a `DataConnect` instance to the action shortcut function or `MutationRef` function.
```typescript
createUser(dc: DataConnect, vars: CreateUserVariables): MutationPromise<CreateUserData, CreateUserVariables>;

interface CreateUserRef {
  ...
  (dc: DataConnect, vars: CreateUserVariables): MutationRef<CreateUserData, CreateUserVariables>;
}
export const createUserRef: CreateUserRef;
```

If you need the name of the operation without creating a ref, you can retrieve the operation name by calling the `operationName` property on the createUserRef:
```typescript
const name = createUserRef.operationName;
console.log(name);
```

### Variables
The `CreateUser` mutation requires an argument of type `CreateUserVariables`, which is defined in [dataconnect-generated/index.d.ts](./index.d.ts). It has the following fields:

```typescript
export interface CreateUserVariables {
  displayName: string;
  email?: string | null;
  photoUrl?: string | null;
}
```
### Return Type
Recall that executing the `CreateUser` mutation returns a `MutationPromise` that resolves to an object with a `data` property.

The `data` property is an object of type `CreateUserData`, which is defined in [dataconnect-generated/index.d.ts](./index.d.ts). It has the following fields:
```typescript
export interface CreateUserData {
  user_insert: User_Key;
}
```
### Using `CreateUser`'s action shortcut function

```typescript
import { getDataConnect } from 'firebase/data-connect';
import { connectorConfig, createUser, CreateUserVariables } from '@dataconnect/generated';

// The `CreateUser` mutation requires an argument of type `CreateUserVariables`:
const createUserVars: CreateUserVariables = {
  displayName: ..., 
  email: ..., // optional
  photoUrl: ..., // optional
};

// Call the `createUser()` function to execute the mutation.
// You can use the `await` keyword to wait for the promise to resolve.
const { data } = await createUser(createUserVars);
// Variables can be defined inline as well.
const { data } = await createUser({ displayName: ..., email: ..., photoUrl: ..., });

// You can also pass in a `DataConnect` instance to the action shortcut function.
const dataConnect = getDataConnect(connectorConfig);
const { data } = await createUser(dataConnect, createUserVars);

console.log(data.user_insert);

// Or, you can use the `Promise` API.
createUser(createUserVars).then((response) => {
  const data = response.data;
  console.log(data.user_insert);
});
```

### Using `CreateUser`'s `MutationRef` function

```typescript
import { getDataConnect, executeMutation } from 'firebase/data-connect';
import { connectorConfig, createUserRef, CreateUserVariables } from '@dataconnect/generated';

// The `CreateUser` mutation requires an argument of type `CreateUserVariables`:
const createUserVars: CreateUserVariables = {
  displayName: ..., 
  email: ..., // optional
  photoUrl: ..., // optional
};

// Call the `createUserRef()` function to get a reference to the mutation.
const ref = createUserRef(createUserVars);
// Variables can be defined inline as well.
const ref = createUserRef({ displayName: ..., email: ..., photoUrl: ..., });

// You can also pass in a `DataConnect` instance to the `MutationRef` function.
const dataConnect = getDataConnect(connectorConfig);
const ref = createUserRef(dataConnect, createUserVars);

// Call `executeMutation()` on the reference to execute the mutation.
// You can use the `await` keyword to wait for the promise to resolve.
const { data } = await executeMutation(ref);

console.log(data.user_insert);

// Or, you can use the `Promise` API.
executeMutation(ref).then((response) => {
  const data = response.data;
  console.log(data.user_insert);
});
```

## AddRecipe
You can execute the `AddRecipe` mutation using the following action shortcut function, or by calling `executeMutation()` after calling the following `MutationRef` function, both of which are defined in [dataconnect-generated/index.d.ts](./index.d.ts):
```typescript
addRecipe(vars: AddRecipeVariables): MutationPromise<AddRecipeData, AddRecipeVariables>;

interface AddRecipeRef {
  ...
  /* Allow users to create refs without passing in DataConnect */
  (vars: AddRecipeVariables): MutationRef<AddRecipeData, AddRecipeVariables>;
}
export const addRecipeRef: AddRecipeRef;
```
You can also pass in a `DataConnect` instance to the action shortcut function or `MutationRef` function.
```typescript
addRecipe(dc: DataConnect, vars: AddRecipeVariables): MutationPromise<AddRecipeData, AddRecipeVariables>;

interface AddRecipeRef {
  ...
  (dc: DataConnect, vars: AddRecipeVariables): MutationRef<AddRecipeData, AddRecipeVariables>;
}
export const addRecipeRef: AddRecipeRef;
```

If you need the name of the operation without creating a ref, you can retrieve the operation name by calling the `operationName` property on the addRecipeRef:
```typescript
const name = addRecipeRef.operationName;
console.log(name);
```

### Variables
The `AddRecipe` mutation requires an argument of type `AddRecipeVariables`, which is defined in [dataconnect-generated/index.d.ts](./index.d.ts). It has the following fields:

```typescript
export interface AddRecipeVariables {
  title: string;
  description: string;
  prepTimeMinutes: number;
  cookTimeMinutes: number;
  servings: number;
  category?: string | null;
  imageUrl?: string | null;
}
```
### Return Type
Recall that executing the `AddRecipe` mutation returns a `MutationPromise` that resolves to an object with a `data` property.

The `data` property is an object of type `AddRecipeData`, which is defined in [dataconnect-generated/index.d.ts](./index.d.ts). It has the following fields:
```typescript
export interface AddRecipeData {
  recipe_insert: Recipe_Key;
}
```
### Using `AddRecipe`'s action shortcut function

```typescript
import { getDataConnect } from 'firebase/data-connect';
import { connectorConfig, addRecipe, AddRecipeVariables } from '@dataconnect/generated';

// The `AddRecipe` mutation requires an argument of type `AddRecipeVariables`:
const addRecipeVars: AddRecipeVariables = {
  title: ..., 
  description: ..., 
  prepTimeMinutes: ..., 
  cookTimeMinutes: ..., 
  servings: ..., 
  category: ..., // optional
  imageUrl: ..., // optional
};

// Call the `addRecipe()` function to execute the mutation.
// You can use the `await` keyword to wait for the promise to resolve.
const { data } = await addRecipe(addRecipeVars);
// Variables can be defined inline as well.
const { data } = await addRecipe({ title: ..., description: ..., prepTimeMinutes: ..., cookTimeMinutes: ..., servings: ..., category: ..., imageUrl: ..., });

// You can also pass in a `DataConnect` instance to the action shortcut function.
const dataConnect = getDataConnect(connectorConfig);
const { data } = await addRecipe(dataConnect, addRecipeVars);

console.log(data.recipe_insert);

// Or, you can use the `Promise` API.
addRecipe(addRecipeVars).then((response) => {
  const data = response.data;
  console.log(data.recipe_insert);
});
```

### Using `AddRecipe`'s `MutationRef` function

```typescript
import { getDataConnect, executeMutation } from 'firebase/data-connect';
import { connectorConfig, addRecipeRef, AddRecipeVariables } from '@dataconnect/generated';

// The `AddRecipe` mutation requires an argument of type `AddRecipeVariables`:
const addRecipeVars: AddRecipeVariables = {
  title: ..., 
  description: ..., 
  prepTimeMinutes: ..., 
  cookTimeMinutes: ..., 
  servings: ..., 
  category: ..., // optional
  imageUrl: ..., // optional
};

// Call the `addRecipeRef()` function to get a reference to the mutation.
const ref = addRecipeRef(addRecipeVars);
// Variables can be defined inline as well.
const ref = addRecipeRef({ title: ..., description: ..., prepTimeMinutes: ..., cookTimeMinutes: ..., servings: ..., category: ..., imageUrl: ..., });

// You can also pass in a `DataConnect` instance to the `MutationRef` function.
const dataConnect = getDataConnect(connectorConfig);
const ref = addRecipeRef(dataConnect, addRecipeVars);

// Call `executeMutation()` on the reference to execute the mutation.
// You can use the `await` keyword to wait for the promise to resolve.
const { data } = await executeMutation(ref);

console.log(data.recipe_insert);

// Or, you can use the `Promise` API.
executeMutation(ref).then((response) => {
  const data = response.data;
  console.log(data.recipe_insert);
});
```

