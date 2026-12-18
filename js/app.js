$(document).ready(function(){
    
    $('#loadProduct').click(function(){
        $.ajax({
            url : "https://dummyjson.com/carts",
            method : 'GET',
            success : function(response){
                let rows = '';

                for(const cart of response.carts){
                    for(const product of cart.products){
                        rows +=`

                        <tr>

                            <td>${cart.id}</td>
                            <td>${product.id}</td>
                            <td>${product.title}</td>
                            <td>${product.price.toFixed(2)}</td>
                            <td>${product.quantity}</td>
                            
                            <td>${product.total.toFixed(2)}</td>
                            <td>${product.discountedTotal.toFixed(2)}</td>


                        
                        
                        
                        
                        
                        </tr>


                        
                        
                        `
                    }
                }

                $("#cartData").html(rows)


            },
            error : function(status){
                console.log("Failed to fetch data")
            }


        })


    })
})