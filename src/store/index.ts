// store/index.ts or store/store.ts
import { configureStore } from "@reduxjs/toolkit";
import authReducer from "./authSlice";
import repairReducer from "./slice/repairSlice";
import taskReducer from "./slice/taskSlice";
import { repairApi } from "./api/repairApi";
import { taskApi } from "./api/taskApi";
import { userApi } from "./api/userAPi";

export const store = configureStore({
  reducer: {
    auth: authReducer,
    repair: repairReducer,
    task: taskReducer,
    [repairApi.reducerPath]: repairApi.reducer,
    [taskApi.reducerPath]: taskApi.reducer,
    [userApi.reducerPath]: userApi.reducer,
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware()
      .concat(repairApi.middleware)
      .concat(taskApi.middleware)
      .concat(userApi.middleware),
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;