$(document).ready(function () {
  let products = [];
  let filteredProducts = [];
  let sortColumn = null;
  let sortDirection = "desc";
  let isFilterApplied = false;
  let currentPage = 1;
  let rowsPerPage = 10;
  let cartSortDirection = "asc";

  function disProducts() {
    let currentProducts = isFilterApplied ? filteredProducts : products;

    paginationProducts(sortCurrentProducts(currentProducts));
  }

  $("#loadProduct").click(function () {
    $.ajax({
      url: "https://dummyjson.com/carts",
      method: "GET",
      success: function (response) {
        let rows = "";

        for (const cart of response.carts) {
          for (const product of cart.products) {
            products.push({
              cartId: cart.id,
              productId: product.id,
              title: product.title,
              price: product.price,
              quantity: product.quantity,
              total: product.total,
              discount: product.discountPercentage,
              discountedTotal: product.discountedTotal,
            });
          }
        }

        disProducts();
        $("#addProductSection").hide();
        $("editProductSection").hide();
        $("#cartSection").show();
        $("#filterSection").show();

        // $("#cartData").html(rows)
      },
      error: function (status) {
        console.log("Failed to fetch data");
      },
    });
  });

  function getNextCartId() {
    if (products.length === 0) {
      return 1;
    }

    let maxCartId = Math.max(...products.map((product) => product.cartId));

    return maxCartId + 1;
  }

  function getNextProductId(cartId) {
    let cartProducts = products.filter(function (product) {
      return product.cartId === cartId;
    });

    if (cartProducts.length > 0) {
      let maxProductId = Math.max(
        ...cartProducts.map((product) => product.productId),
      );

      return maxProductId + 1;
    }

    if (products.length === 0) {
      return 1;
    }

    let maxProductId = Math.max(
      ...products.map((product) => product.productId),
    );

    return maxProductId + 1;
  }

  function setDefaultAddIds(cartId = null) {
    let selectedCartId = cartId === null ? getNextCartId() : cartId;

    $("#cartId").val(selectedCartId);

    $("#productId").val(getNextProductId(selectedCartId));
  }

  $("#addProduct").click(function () {
    setDefaultAddIds();
    $("#cartSection").hide();
    $("#filterSection").hide();
    $("#addProductSection").show();
  });

  $("#productForm").submit(function (event) {
    event.preventDefault();

    let cartId = Number($("#cartId").val());
    let productId = Number($("#productId").val());
    let title = $("#title").val().trim();
    let price = Number($("#productPrice").val());
    let quantity = Number($("#productQuantity").val());
    let discount = Number($("#productDiscount").val());

    let total = price * quantity;

    let discountedTotal = total - (total * discount) / 100;

    let newProduct = {
      cartId: cartId,
      productId: productId,
      title: title,
      price: price,
      quantity: quantity,
      total: total,
      discount: discount,
      discountedTotal: discountedTotal,
    };

    products.push(newProduct);

    disProducts();

    $("#addProductSection").hide();

    $("#cartSection").show();

    $("#productForm")[0].reset();

    alert("Product Added");
  });

  $("#cancelADD").click(function () {
    $("#productForm")[0].reset();
    $("#addProductSection").hide();
    $("#cartSection").show();
  });

  $("#deleteProduct").click(function () {
    let prodId = prompt("Enter ProductId to delete: ");

    if (prodId === null) {
      return;
    }

    prodId = prodId.trim();

    if (prodId === "") {
      alert("Please Enter a Product Id");
      return;
    }

    let productExist = products.some(function (product) {
      return product.productId === Number(prodId);
    });

    if (!productExist) {
      alert("Product Not Found");
      return;
    }

    products = products.filter((prod) => {
      return prod.productId !== Number(prodId);
    });

    disProducts();

    $("#filterSection").hide();

    $("cartSection").show();

    alert("Product deleted...");
  });

  //editing the product : #editProductSection , #editProductForm
  let editingProduct = null;
  let editingDiscount = 0;
  //   $("#editProduct").click(function () {
  //     let productId = prompt("Enter Product Id: ");

  //     if (productId === null) {
  //       return;
  //     }

  //     productId = productId.trim();

  //     if (productId === "") {
  //       alert("Please Enter a product Id");
  //       return;
  //     }

  //     let product = products.find((prod) => {
  //       return prod.productId === Number(productId);
  //     });

  //     editingProduct = product;

  //     if (!product) {
  //       alert("Product Not Found");
  //       return;
  //     }

  //     if (product.total > 0) {
  //       editingDiscount =
  //         ((product.total - product.discountedTotal) / product.total) * 100;
  //     } else {
  //       editingDiscount = 0;
  //     }

  //     $("#editCartId").val(product.cartId);
  //     $("#editproductId").val(product.productId);
  //     $("#editTitle").val(product.title);
  //     $("#editprice").val(product.price);
  //     $("#editquantity").val(product.quantity);
  //     $("#editDiscount").val(editingDiscount.toFixed(2));

  //     $("#cartSection").hide();
  //     $("#filterSection").hide();
  //     $("#addProductSection").hide();
  //     $("#editProductSection").show();
  //   });

  $("#cartData").on("click", ".edit-row", function () {
    let cartId = Number($(this).attr("data-cart-id"));
    let productId = Number($(this).attr("data-product-id"));

    let confirmEdit = confirm(`Do you want to edit Product ID ${productId}?`);

    if (!confirmEdit) {
      return;
    }

    let product = products.find(function (prod) {
      return prod.cartId === cartId && prod.productId === productId;
    });

    if (!product) {
      alert("Product not found!");
      return;
    }

    editingProduct = product;

    if (product.total > 0) {
      editingDiscount =
        ((product.total - product.discountedTotal) / product.total) * 100;
    } else {
      editingDiscount = 0;
    }

    $("#editCartId").val(product.cartId);
    $("#editproductId").val(product.productId);
    $("#editTitle").val(product.title);
    $("#editprice").val(product.price);
    $("#editquantity").val(product.quantity);
    $("#editDiscount").val(editingDiscount.toFixed(2));

    $("#cartSection").hide();
    $("#filterSection").hide();
    $("#addProductSection").hide();
    $("#editProductSection").show();
  });

  $("#editProductForm").submit(function (event) {
    event.preventDefault();

    let cartId = Number($("#editCartId").val());
    let productId = Number($("#editproductId").val());
    let title = $("#editTitle").val().trim();
    let price = Number($("#editprice").val());
    let quantity = Number($("#editquantity").val());
    let discount = Number($("#editDiscount").val());

    editingProduct.cartId = cartId;
    editingProduct.productId = productId;
    editingProduct.title = title;
    editingProduct.price = price;
    editingProduct.quantity = quantity;
    editingProduct.discount = discount;

    disProducts();

    $("#editProductSection").hide();

    $("#cartSection").show();
    $("#editProductForm")[0].reset();
    editingProduct = null;
    alert("Product Updated...");
  });

  $("#cancelEdit").click(function () {
    $("#editProductForm")[0].reset();
    editingProduct = null;

    $("#editProductSection").hide(1000);
    $("#cartSection").show();
  });

  $("#applyfilterbtn").click(function () {
    applyfilter();
  });

  function applyfilter() {
    currentPage = 1;
    let priceFilter = $("#priceFilter").val();

    let minPrice = 0;
    let maxPrice = Infinity;

    if (priceFilter !== "") {
      minPrice = Number(priceFilter.split("-")[0]);
      maxPrice = Number(priceFilter.split("-")[1]);
    }

    let quantityFilter = $("#quantityFilter").val();
    let minQt = 0;
    let maxQt = Infinity;
    if (quantityFilter !== "") {
      minQt = Number(quantityFilter.split("-")[0]);
      maxQt = Number(quantityFilter.split("-")[1]);
    }

    let discountFilter = $("#discountFilter").val();
    let minDisc = 0;
    let maxDisc = Infinity;
    if (discountFilter !== "") {
      minDisc = Number(discountFilter.split("-")[0]);
      maxDisc = Number(discountFilter.split("-")[1]);
    }

    filteredProducts = products.filter((product) => {
      let priceMatch = true;
      let quantityMatch = true;
      let discountMatch = true;

      priceMatch = product.price >= minPrice && product.price <= maxPrice;

      quantityMatch = product.quantity >= minQt && product.quantity <= maxQt;

      discountMatch =
        product.discount >= minDisc && product.discount <= maxDisc;

      return priceMatch && quantityMatch && discountMatch;
    });

    isFilterApplied = true;

    disFilteredProd(filteredProducts);
  }

  function disFilteredProd(productList) {
    paginationProducts(sortCurrentProducts(productList));
  }

  function sortCurrentProducts(productList) {
    // let sortedProducts = [...productList];

    // if (sortColumn === null) {
    //   return sortedProducts;
    // }

    // sortedProducts.sort(function (a, b) {
    //   let valueA = a[sortColumn];
    //   let valueB = b[sortColumn];

    //   let comparison;

    //   if (typeof valueA === "string") {
    //     comparison = valueA.localeCompare(valueB);
    //   } else {
    //     comparison = Number(valueA) - Number(valueB);
    //   }

    //   return sortDirection === "desc" ? -comparison : comparison;
    // });

    // return sortedProducts;

    let sortedProducts = [...productList];

    
    let cartGroups = new Map();

    sortedProducts.forEach(function (product) {
      if (!cartGroups.has(product.cartId)) {
        cartGroups.set(product.cartId, []);
      }

      cartGroups.get(product.cartId).push(product);
    });

    
    for (let productsInCart of cartGroups.values()) {
      if (sortColumn === null) {
        continue;
      }

      productsInCart.sort(function (a, b) {
        let valueA = a[sortColumn];
        let valueB = b[sortColumn];

        let comparison;

        if (typeof valueA === "string") {
          comparison = valueA.localeCompare(valueB);
        } else {
          comparison = Number(valueA) - Number(valueB);
        }

        return sortDirection === "desc" ? -comparison : comparison;
      });
    }

    
    let cartIds = [...cartGroups.keys()].sort(function (a, b) {
      return cartSortDirection === "desc" ? b - a : a - b;
    });

    
    let finalProducts = [];

    cartIds.forEach(function (cartId) {
      finalProducts.push(...cartGroups.get(cartId));
    });

    return finalProducts;
  }

  $("#clearfilterbtn").click(function () {
    $("#priceFilter").val("");
    $("#quantityFilter").val("");
    $("#discountFilter").val("");

    isFilterApplied = false;

    filteredProducts = [...products];

    disProducts(filteredProducts);
    $("#cartSection").show();
  });

  //sort
  function sortProducts(column) {
    if (!column) {
      return;
    }

    if (column == "cartId") {
      cartSortDirection = cartSortDirection === "asc" ? "desc" : "asc";
    } else {
      if (sortColumn !== column) {
        sortColumn = column;
        sortDirection = "desc";
        
      } else {
        sortDirection = sortDirection === "desc" ? "asc" : "desc";
      }
    }

    currentPage = 1;
    disProducts();
  }

  $("#cartTable thead th[data-sort]").click(function () {
    let column = $(this).data("sort");

    sortProducts(column);
  });

  function renderProducts(productsList) {
    $("#cartData").empty();

    let index = 0;

    while (index < productsList.length) {
      let cartId = productsList[index].cartId;

      let end = index;

      while (end < productsList.length && productsList[end].cartId === cartId) {
        end++;
      }

      let rowspan = end - index;

      for (let i = index; i < end; i++) {
        let product = productsList[i];
        let row = $("<tr>");

        if (i === index) {
          row.append($("<td>").text(cartId).attr("rowspan", rowspan));
        }

        row.append($("<td>").text(product.productId));
        row.append($("<td>").text(product.title));
        row.append($("<td>").text(product.price.toFixed(2)));
        row.append($("<td>").text(product.quantity));
        row.append($("<td>").text(product.total.toFixed(2)));
        row.append($("<td>").text(product.discount ?? 0));
        row.append($("<td>").text(product.discountedTotal.toFixed(2)));

        let actioncell = $("<td>");

        let editBtn = $("<button>")
          .text("Edit")
          .addClass("btn btn-warning btn-sm me-2 edit-row")
          .attr("data-cart-id", product.cartId)
          .attr("data-product-id", product.productId);

        let deleteBtn = $("<button>")
          .text("Delete")
          .addClass("btn btn-danger btn-sm delete-row")
          .attr("data-cart-id", product.cartId)
          .attr("data-product-id", product.productId);

        actioncell.append(editBtn, deleteBtn);
        row.append(actioncell);

        $("#cartData").append(row);
      }
      index = end;
    }
  }

  //Data loading automatically when loading the page
  function loadProducts() {
    $.ajax({
      url: "https://dummyjson.com/carts",
      method: "GET",
      success: function (response) {
        products = [];
        filteredProducts = [];
        isFilterApplied = false;

        for (const cart of response.carts) {
          for (const product of cart.products) {
            products.push({
              cartId: cart.id,
              productId: product.id,
              title: product.title,
              price: product.price,
              quantity: product.quantity,
              total: product.total,
              discount: product.discountPercentage,
              discountedTotal: product.discountedTotal,
            });
          }
        }

        disProducts();

        $("#cartSection").show();
        $("#filterSection").show();

        $("#addProductSection").hide();
        $("#editProductSection").hide();
      },

      error: function () {
        console.log("Unable to process data");
        alert("Failed to fetch data");
      },
    });
  }

  loadProducts();

  $("#cartData").on("click", ".delete-row", function () {
    let cartId = Number($(this).attr("data-cart-id"));
    let productId = Number($(this).attr("data-product-id"));

    let confirmDelete = confirm(
      `Are you sure you want to delete Product ID ${productId} from Cart ID ${cartId}?`,
    );

    if (!confirmDelete) {
      return;
    }

    products = products.filter(function (product) {
      return !(product.cartId === cartId && product.productId === productId);
    });

    if (isFilterApplied) {
      applyfilter();
    } else {
      disProducts();
    }

    alert("Product deleted successfully!");
  });

  function paginationProducts(productsList) {
    let totalRecords = productsList.length;
    let totalPages = Math.ceil(totalRecords / rowsPerPage);

    if (totalPages === 0) {
      currentPage = 1;
    } else if (currentPage > totalPages) {
      currentPage = totalPages;
    }

    let startIndex = (currentPage - 1) * rowsPerPage;

    let endIndex = startIndex + rowsPerPage;

    let paginatedProducts = productsList.slice(startIndex, endIndex);
    renderProducts(paginatedProducts);

    $("#pageInfo").text(
      `Showing ${totalRecords === 0 ? 0 : startIndex + 1} - ${Math.min(endIndex, totalRecords)} of ${totalRecords} records`,
    );

    $("#prevPage").prop("disabled", currentPage === 1);

    $("#pageNumbers").empty();

    for (let i = 1; i <= totalPages; i++) {
      let pageBtn = $("<button>").text(i).addClass("btn btn-outline-primary");

      if (i === currentPage) {
        pageBtn.addClass("active");
      }

      pageBtn.attr("data-page", i);

      $("#pageNumbers").append(pageBtn);
    }
  }

  $("#prevPage").click(function () {
    if (currentPage > 1) {
      currentPage--;
      disProducts();
    }
  });

  $("#nextPage").click(function () {
    let currentProducts = isFilterApplied ? filteredProducts : products;

    let totalPages = Math.ceil(currentProducts.length / rowsPerPage);
    if (currentPage < totalPages) {
      currentPage++;

      disProducts();
    }
  });

  $("#pageNumbers").on("click", "button", function () {
    currentPage = Number($(this).attr("data-page"));

    disProducts();
  });
});
