const totalSum = document.getElementById('overall-sum');
const itemDesc = document.getElementById('item-desc');
const itemPrice = document.getElementById('item-price');
const addBtn = document.getElementById('add-btn');
const clearBtn = document.getElementById('clear-btn');
const shoppingList = document.getElementById('shopping-list');
const filter = document.getElementById('filter-input');
const compareModal = document.getElementById('compare-modal');
const compareList = document.getElementById('comparison-list');
const saveBtn = document.getElementById('save-btn');
const openCompareModalBtn = document.getElementById('compare-btn');
const cleanPrevList = document.getElementById('clear-prev-btn');
const compareFilter = document.getElementById('filter-compare-input');

class NewItem {
  // Add new Item
  constructor(name, price, qty, id) {
    this.description = name;
    this.price = price;
    this.qty = qty;
    this._calcItemTotal();
    this.id = id;
  }
  _calcItemTotal() {
    this.total = this.price * this.qty;
  }
}

class App {
  #compareArr = JSON.parse(localStorage.getItem('compareItems')) || [];
  #arrData = JSON.parse(localStorage.getItem('savedItems')) || [];
  #listArr = this.#arrData.map(
    arr => new NewItem(arr.description, arr.price, arr.qty, arr.id),
  );
  #id =
    this.#listArr.length > 0
      ? Math.max(...this.#listArr.map(i => i.id)) + 1
      : 1;

  constructor() {
    this._loadUI();
    addBtn.addEventListener('click', this._addProductToList.bind(this));
    shoppingList.addEventListener('click', this._changeQty.bind(this));
    clearBtn.addEventListener('click', this._clearList.bind(this));
    filter.addEventListener('input', this._filterList.bind(this));
    saveBtn.addEventListener('click', this._saveComparison.bind(this));
    openCompareModalBtn.addEventListener(
      'click',
      this._showComparisonModal.bind(this),
    );
    compareModal.addEventListener('click', this._closeModal.bind(this));
    cleanPrevList.addEventListener('click', this._clearPrevList.bind(this));
    compareFilter.addEventListener('input', this._compareFilter.bind(this));
  }

  // add product to list
  _addProductToList(e) {
    e.preventDefault();
    filter.value = '';
    // get products
    const itemName = itemDesc.value;
    const price = +itemPrice.value;

    // validate input
    if (itemName === '' || price <= 0) {
      alert('Por favor ingrese articulo y precio');
      return;
    }
    // add them to storage
    const product = new NewItem(itemName, price, 1, this.#id);
    this.#listArr.push(product);
    this.#id++;

    const saveProduct = JSON.stringify(this.#listArr);
    localStorage.setItem('savedItems', saveProduct);
    this._updateUI(this.#listArr);
  }
  // Separate method to update the UI and calc balance
  _updateUI(Arr) {
    const totalSpent = Arr.reduce((acc, cur) => {
      return acc + cur.total;
    }, 0);
    totalSum.textContent = `C$${totalSpent.toFixed(2)}`;
    shoppingList.innerHTML = '';

    if (this.#listArr.length === 0) {
      filter.style.display = 'none';
      clearBtn.style.display = 'none';
    } else if (this.#listArr.length > 0) {
      filter.style.display = 'block';
      clearBtn.style.display = 'block';
    }

    Arr.forEach(obj => {
      const html = `<li data-id="${obj.id}"
            class="relative bg-white p-4 pr-8 rounded-lg shadow-sm border border-gray-100 flex items-center justify-between"
          >
            <button
              class="delete-btn absolute top-2 right-2 text-red-500 hover:text-red-700 font-bold text-xl leading-none active:scale-90 transition-transform"
            >
              &times;
            </button>

            <div class="flex-1">
              <p class="font-bold text-gray-800 text-lg product-name">${obj.description}</p>
              <p class="text-sm text-gray-400">
                C$<span class="unit-price">${obj.price.toFixed(2)}</span>/c.u.
              </p>
            </div>

            <div
              class="flex items-center gap-1 bg-gray-100 rounded-lg p-1 mr-3"
            >
              <button
                class="substract w-8 h-8 flex items-center justify-center bg-white rounded text-gray-600 shadow-sm font-bold text-xl active:bg-gray-200"
              >
                -
              </button>
              <span class="w-8 text-center font-bold text-gray-700 item-qty"
                >${obj.qty}</span
              >
              <button
                class="sum w-8 h-8 flex items-center justify-center bg-white rounded text-gray-600 shadow-sm font-bold text-xl active:bg-gray-200"
              >
                +
              </button>
            </div>

            <div class="text-right min-w-[4.5rem]">
              <p class="font-bold text-indigo-600 text-lg item-total">
                C$${obj.total.toFixed(2)}
              </p>
            </div>
          </li>`;
      shoppingList.insertAdjacentHTML('afterbegin', html);
    });
    itemDesc.value = '';
    itemPrice.value = '';
  }

  _loadUI() {
    if (this.#listArr.length > 0) {
      this._updateUI(this.#listArr);
    } else {
      filter.style.display = 'none';
      clearBtn.style.display = 'none';
    }
  }

  //! change item quantity ---- Fix!
  _changeQty(e) {
    const target = e.target;

    if (
      !target.classList.contains('sum') &&
      !target.classList.contains('substract') &&
      !target.classList.contains('delete-btn')
    )
      return;
    if (target.classList.contains('delete-btn')) {
      this._removeItem(e);
      return;
    }

    const btnItem = target.closest('li');
    if (!btnItem) return;

    const id = +btnItem.dataset.id;

    const item = this.#listArr.find(obj => obj.id === id);
    if (!item) return;

    if (target.classList.contains('sum')) {
      item.qty++;
    }
    if (target.classList.contains('substract')) {
      if (item.qty > 1) {
        item.qty--;
      } else {
        this._removeItem(e);
        return;
      }
    }

    item._calcItemTotal();
    localStorage.setItem('savedItems', JSON.stringify(this.#listArr));
    this._updateUI(this.#listArr);

    if (this.#listArr.length === 0) {
      this._restoreExampleList();
    }
  }

  _removeItem(e) {
    const target = e.target;

    if (
      target.classList.contains('delete-btn') ||
      target.classList.contains('substract')
    ) {
      const btnItem = target.closest('li');
      const id = +btnItem.dataset.id;

      if (confirm('Quieres remover este articulo?')) {
        this.#listArr = this.#listArr.filter(obj => obj.id !== id);
        localStorage.setItem('savedItems', JSON.stringify(this.#listArr));
        this._updateUI(this.#listArr);
        filter.value = '';
        if (this.#listArr.length === 0) {
          this._restoreExampleList();
        }
      }
    }
  }

  _clearList() {
    if (confirm('Quieres limpiar la lista?')) {
      this.#listArr = [];
      this.#id = 1;
      localStorage.removeItem('savedItems');
      this._updateUI(this.#listArr);
      this._restoreExampleList();
    }
  }

  _filterList(e) {
    const search = e.target.value.toLowerCase();
    const filteredArr = this.#listArr.filter(obj =>
      obj.description.toLowerCase().includes(search),
    );
    this._updateUI(filteredArr);

    // if (filteredArr.length === 0) {
    //   this._updateUI(this.#listArr);
    // }
  }

  _restoreExampleList() {
    const html = `
    <li class="bg-white p-4 rounded-lg border border-dashed border-gray-300 flex items-center justify-between opacity-60">
      <div class="flex-1">
        <p class="font-bold text-gray-400 text-lg">Ejemplo: Leche</p>
        <p class="text-sm text-gray-400">C$25.00/c.u.</p>
      </div>
      <span class="text-xs text-gray-400 italic">Agrega un artículo arriba</span>
    </li>`;
    shoppingList.insertAdjacentHTML('beforeend', html);
  }

  _saveComparison() {
    if (this.#listArr.length === 0) return;
    if (this.#compareArr.length === 0) {
      this.#compareArr = JSON.parse(JSON.stringify(this.#listArr));
      localStorage.setItem('compareItems', JSON.stringify(this.#compareArr));
      saveBtn.textContent = 'Listo!';
      setTimeout(() => {
        saveBtn.textContent = 'Guardar Lista';
      }, 3000);
    } else if (this.#compareArr.length > 0) {
      if (
        confirm('Esta accion eliminara tu lista anterior, quieres continuar?')
      ) {
        this.#compareArr = JSON.parse(JSON.stringify(this.#listArr));
        localStorage.setItem('compareItems', JSON.stringify(this.#compareArr));
        saveBtn.textContent = 'Listo!';
        setTimeout(() => {
          saveBtn.textContent = 'Guardar Lista';
        }, 3000);
      }
    }
  }

  _showComparisonModal() {
    if (this.#compareArr.length === 0) {
      alert('No hay listas guardadas!');
      return;
    }
    this._modalUIUpdate(this.#compareArr);
  }

  _modalUIUpdate(arr) {
    compareList.innerHTML = '';
    const totalSpent = arr.reduce((acc, cur) => {
      return acc + cur.total;
    }, 0);
    document.querySelector('.prev-car-total').textContent =
      `Total Anterior: C$${totalSpent.toFixed(2)}`;
    arr.forEach(el => {
      const html = `<li data-id="${el.id}" class="relative bg-white p-4 pr-8 rounded-lg shadow-sm border border-gray-100 flex items-center justify-between">
              <div class="flex-1">
              <p class="font-bold text-gray-800 text-lg product-name">${el.description}</p>
              <p class="text-sm text-gray-400">
                C$<span class="unit-price">${el.price.toFixed(2)}</span>/c.u.
              </p>
              </div>
                <div class="text-left min-w-[4.5rem]"><span class="w-8 text-center font-bold text-gray-500">X ${el.qty}</span></div>
                <div class="text-right min-w-[4.5rem]">
                <p class="font-bold text-indigo-600 text-lg item-total">
                C$${el.total.toFixed(2)}
              </p>
            </div>
          </li>`;

      compareList.insertAdjacentHTML('afterbegin', html);
    });
    compareModal.classList.remove('hidden');
  }

  _closeModal(e) {
    const target = e.target;

    if (
      target.classList.contains('close-modal-btn') ||
      target.classList.contains('modal-view')
    ) {
      compareModal.classList.add('hidden');
      compareFilter.value = '';
    }
  }

  _clearPrevList() {
    if (confirm('Quieres limpiar la lista guardada?')) {
      this.#compareArr = [];
      localStorage.removeItem('compareItems');
      compareList.innerHTML = '';
      compareModal.classList.add('hidden');
    }
  }

  _compareFilter(e) {
    const search = e.target.value.toLowerCase();
    const filteredArr = this.#compareArr.filter(obj =>
      obj.description.toLowerCase().includes(search),
    );
    this._modalUIUpdate(filteredArr);
    // console.log(filteredArr);
  }
}
const appLoad = new App();
