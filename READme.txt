About this app :
 -> Its an Ecommerce web application , where a user can view products , browser products , buy products , and much more
 -> products in this app can be filtered , based upon category as each item has a category 

Tech Stack
 -> For forntend = React 
 -> Backend = DB = Supabase

How to run:
    ->clone the repository and open the project in terminal or VS code
    ->run npm install
    ->as this project requires supabase ,at the end of the project a sql editor will be created 


Notable requirements:
   ->only admin can add , delete or update products  
   ->only customer can direct proceed to checkout and review the rating
   ->guests can place products in cart but require login 

Tasks:
  =>completed:
      ->successfully created category and products tbale in db 
      ->products table has a column as category for association purposes
      ->created admin side functionality successfully
            * admin can create any category
            * admin can create, update, delete any products successfully 
            NOTE (for now admin routes have not been protected )
            * show all products card on admin page 


       ->we have functionality for guest and customer
       ->a user can broswer products 
       ->add products to cart
       ->remove products form cart
       ->increase or decrease quantity relatively 
       ->can view a specific prodcuts detail
       ->a category showCase (products are filtered based upon the particularly choosed category)
       ->an order summary section has been added (before checkout stage)

       ->Admin as well as for an user featured + non featured products are shown 
    

  => in progress
      ->signup and signin feature 
      ->wish list (for users)
      ->search field
      ->sorting
      ->show related products

   => to be completed
      -> protected routes
      ->rating and review
      -> Customer Account related details
      ->wishlist , order , checkout implmentation on Backend
      ->all order related features are yet to be implemented
      ->dashbaord 
      





