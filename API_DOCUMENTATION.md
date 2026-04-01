# Category & SubCategory API Documentation

**Base URL:** `http://localhost:8081`

---

## Category Module
**Endpoint:** `/category`

### 1. Create Category
- **URL:** `http://localhost:8081/category`
- **Method:** `POST`
- **Body:** `{ "code": "CAT01", "name": "Electronics", "isActive": true }`

### 2. Get All Categories
- **URL:** `http://localhost:8081/category`
- **Method:** `GET`

### 3. Toggle Status (Category)
- **URL:** `http://localhost:8081/category/:id/status`
- **Method:** `PATCH`
- **Body:** `{ "isActive": false }`

---

## SubCategory Module
**Endpoint:** `/sub-category`

### 1. Create SubCategory
Creates a new subcategory linked to a parent category.

- **URL:** `http://localhost:8081/sub-category`
- **Method:** `POST`
- **Body:**
  ```json
  {
    "code": "SUB001",
    "name": "Smartphones",
    "categoryId": 1,
    "isActive": true
  }
  ```
- **Note:** `categoryId` must be an existing Category ID.

### 2. Get All SubCategories
Retrieves list with parent category details.

- **URL:** `http://localhost:8081/sub-category`
- **Method:** `GET`

### 3. Update SubCategory
- **URL:** `http://localhost:8081/sub-category/:id`
- **Method:** `PATCH`
- **Body:** `{ "name": "New Name" }`

### 4. Toggle Status (SubCategory)
- **URL:** `http://localhost:8081/sub-category/:id/status`
- **Method:** `PATCH`
- **Body:** `{ "isActive": false }`

### 5. Delete SubCategory
- **URL:** `http://localhost:8081/sub-category/:id`
- **Method:** `DELETE`

---

## Reference Module (Static Data)
**Endpoint:** `/reference`

### 1. Get All Countries
- **URL:** `http://localhost:8081/reference/countries`
- **Method:** `GET`
- **Response:** List of countries with `code` and `name`.

### 2. Get All Languages
- **URL:** `http://localhost:8081/reference/languages`
- **Method:** `GET`
- **Response:** List of languages with `code` and `name`.

### 3. Get Proficiency Levels
- **URL:** `http://localhost:8081/reference/proficiency-levels`
- **Method:** `GET`
- **Response:** List of proficiency levels (`Beginner`, `Intermediate`, `Professional`, `Expert`).
