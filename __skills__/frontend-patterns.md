# Frontend Patterns: Component → Service → Store

## 1. Service Layer (`services/itemService.js`)
Centralized API interaction.

```javascript
import apiClient from './apiService';

const itemService = {
    getItems: (params) => apiClient.get('/items', { params }),
    createItem: (data) => apiClient.post('/items/create', data),
    updateItem: (id, data) => apiClient.put(`/items/${id}`, data),
};

export default itemService;
```

## 2. Store Layer (`store/itemStore.js`)
Shared state management using Zustand.

```javascript
import { create } from 'zustand';
import itemService from '../services/itemService';

const useItemStore = create((set) => ({
    items: [],
    loading: false,
    fetchItems: async (params) => {
        set({ loading: true });
        try {
            const res = await itemService.getItems(params);
            set({ items: res.data.data, loading: false });
        } catch (err) {
            set({ loading: false });
        }
    }
}));

export default useItemStore;
```

## 3. Component Layer (`pages/ItemPage.jsx`)
Clean UI logic using Hooks and CSS Modules.

```javascript
import styles from './ItemPage.module.css';
import { useForm } from 'react-hook-form';
import toast from 'react-hot-toast';

const ItemPage = () => {
    const { register, handleSubmit, formState: { errors } } = useForm();
    
    const onSubmit = async (data) => {
        const loading = toast.loading("Processing...");
        try {
            await itemService.createItem(data);
            toast.success("Done!", { id: loading });
        } catch (err) {
            toast.error("Failed", { id: loading });
        }
    };

    return (
        <form className={styles.form} onSubmit={handleSubmit(onSubmit)}>
            <input {...register("name", { required: true })} />
            {errors.name && <span>Required</span>}
            <button type="submit">Submit</button>
        </form>
    );
};
```

## 4. UI/UX Standard
- Use **Skeleton** screens or Spinners for loading states.
- Use **Offcanvas** or **Modals** for detail views to keep the main view uncluttered.
- Enforce **Indian Price Formatting** using `Intl.NumberFormat('en-IN')`.
