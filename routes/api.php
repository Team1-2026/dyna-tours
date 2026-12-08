<?php

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;
use App\Http\Controllers\DestinationController;
use App\Http\Controllers\HotelController;
use App\Http\Controllers\EnquiryController;
use App\Http\Controllers\AuthController;
use App\Http\Controllers\ConversationalAgentController;
use App\Http\Controllers\FacilityController;
use App\Http\Controllers\GoogleChatWebhookController;
use App\Http\Controllers\PublicChatController;
use App\Http\Controllers\CrmChatController;
use App\Http\Controllers\FlightPageController;
use App\Http\Controllers\API\VisaController;
use App\Http\Controllers\API\GroupTourController;
use App\Http\Controllers\API\GroupTourPageController;
use App\Http\Controllers\API\GroupTourEnquiryController;
use App\Http\Controllers\API\AboutPageController;
use App\Http\Controllers\API\ContactPageController;
use App\Http\Controllers\API\StaffController;
use App\Http\Controllers\API\CruiseController;
use App\Http\Controllers\API\CruisePageController;
use App\Http\Controllers\API\VisaPageController;
use App\Http\Controllers\API\HomePageController;
use App\Http\Controllers\API\TourPackageController;
use App\Http\Controllers\API\NewsletterController;

use App\Http\Controllers\API\ImageUploadController;

/*
|--------------------------------------------------------------------------
| API Routes
|--------------------------------------------------------------------------
*/

Route::post('/login', [AuthController::class, 'login'])->name('login');
Route::post('/logout', [AuthController::class, 'logout'])->middleware('auth:sanctum');
Route::post('/change-password', [AuthController::class, 'changePassword'])->middleware('auth:sanctum');
Route::get('/user', function (Request $request) {
    return $request->user();
})->middleware('auth:sanctum');

// Public routes

Route::get('/home-page', [HomePageController::class, 'show']);
Route::post('/home-page', [HomePageController::class, 'update']);
Route::put('/home-page', [HomePageController::class, 'update']);

Route::get('/tour-packages', [TourPackageController::class, 'index']);
Route::get('/tour-packages/{id}', [TourPackageController::class, 'show']);
Route::post('/tour-packages', [TourPackageController::class, 'store']);
Route::put('/tour-packages/{id}', [TourPackageController::class, 'update']);
Route::delete('/tour-packages/{id}', [TourPackageController::class, 'destroy']);

Route::get('/packages', [TourPackageController::class, 'index']);
Route::get('/packages/{id}', [TourPackageController::class, 'show']);
Route::post('/packages', [TourPackageController::class, 'store']);
Route::put('/packages/{id}', [TourPackageController::class, 'update']);
Route::delete('/packages/{id}', [TourPackageController::class, 'destroy']);

Route::get('/destinations', [DestinationController::class, 'index']);
Route::get('/destinations/{id}', [DestinationController::class, 'show']);
Route::post('/destinations', [DestinationController::class, 'store']);
Route::put('/destinations/{id}', [DestinationController::class, 'update']);
Route::delete('/destinations/{id}', [DestinationController::class, 'destroy']);

Route::get('/visas', [VisaController::class, 'index']);
Route::get('/visas/{id}', [VisaController::class, 'show']);

Route::get('/group-tours/page', [GroupTourPageController::class, 'show']);
Route::post('/group-tours/page', [GroupTourPageController::class, 'update']);
Route::get('/group-tours', [GroupTourController::class, 'index']);
Route::get('/group-tours/{id}', [GroupTourController::class, 'show'])->where('id', '^(?!page$|enquiries$).*$');
Route::post('/group-tours', [GroupTourController::class, 'store']);
Route::put('/group-tours/{id}', [GroupTourController::class, 'update'])->whereNumber('id');
Route::delete('/group-tours/{id}', [GroupTourController::class, 'destroy'])->whereNumber('id');
Route::post('/group-tours/enquiries', [GroupTourEnquiryController::class, 'store']);

Route::get('/flights/page', [FlightPageController::class, 'get']);
Route::get('/cruise-page', [CruisePageController::class, 'show']);
Route::get('/cruises', [CruiseController::class, 'index']);
Route::get('/cruises/{id}', [CruiseController::class, 'show']);
Route::get('/about-page', [AboutPageController::class, 'show']);
Route::get('/contact-page', [ContactPageController::class, 'show']);
Route::get('/visa-page', [VisaPageController::class, 'show']);
Route::post('/contact/submit', [ContactPageController::class, 'submit']);

Route::get('/hotels', [HotelController::class, 'index']);
Route::get('/hotels/{id}', [HotelController::class, 'show']);

Route::get('/facilities', [FacilityController::class, 'index']);

Route::post('/enquiries', [EnquiryController::class, 'store']);
Route::post('/newsletter/subscribe', [NewsletterController::class, 'subscribe']);

Route::post('/chat/start', [PublicChatController::class, 'start']);
Route::post('/chat/continue', [PublicChatController::class, 'continue']);
Route::get('/chat/messages', [PublicChatController::class, 'messages']);
Route::post('/chat/google-identity', [PublicChatController::class, 'googleIdentity']);
Route::post('/chat/identify', [PublicChatController::class, 'identify']);

Route::post('/google-chat/webhook', GoogleChatWebhookController::class)
    ->middleware('verify.google.chat');

    
// Image upload
Route::post('/upload', [ImageUploadController::class, 'upload']);

// Protected admin routes
Route::middleware('auth:sanctum')->group(function () {
    Route::post('/conversations/start', [ConversationalAgentController::class, 'startConversation']);
    Route::post('/conversations/continue', [ConversationalAgentController::class, 'continueConversation']);

    Route::post('/destinations', [DestinationController::class, 'store']);
    Route::put('/destinations/{id}', [DestinationController::class, 'update']);
    Route::delete('/destinations/{id}', [DestinationController::class, 'destroy']);

    Route::post('/visas', [VisaController::class, 'store']);
    Route::put('/visas/{id}', [VisaController::class, 'update']);
    Route::delete('/visas/{id}', [VisaController::class, 'destroy']);

    Route::post('/hotels', [HotelController::class, 'store']);
    Route::put('/hotels/{id}', [HotelController::class, 'update']);
    Route::delete('/hotels/{id}', [HotelController::class, 'destroy']);

    Route::post('/facilities', [FacilityController::class, 'store']);
    Route::put('/facilities/{id}', [FacilityController::class, 'update'])->whereNumber('id');
    Route::delete('/facilities/{id}', [FacilityController::class, 'destroy'])->whereNumber('id');

    Route::get('/enquiries', [EnquiryController::class, 'index']);
    Route::delete('/enquiries/{id}', [EnquiryController::class, 'destroy'])->whereNumber('id');
    Route::put('/enquiries/{id}/status', [EnquiryController::class, 'updateStatus'])->whereNumber('id');

    Route::get('/crm/chats', [CrmChatController::class, 'index']);  
    Route::get('/crm/chats/{source}/{id}', [CrmChatController::class, 'show'])
        ->whereIn('source', ['website', 'google_chat']);
    Route::put('/crm/chats/{source}/{id}', [CrmChatController::class, 'update'])
        ->whereIn('source', ['website', 'google_chat']);
    Route::delete('/crm/chats/{source}/{id}', [CrmChatController::class, 'destroy'])
        ->whereIn('source', ['website', 'google_chat']);

    // Group Tours Admin Routes
    Route::get('/group-tours/enquiries', [GroupTourEnquiryController::class, 'index']);
    Route::put('/group-tours/enquiries/{id}', [GroupTourEnquiryController::class, 'update'])->whereNumber('id');
    Route::post('/group-tours/page', [GroupTourPageController::class, 'update']);
    Route::post('/group-tours', [GroupTourController::class, 'store']);
    Route::put('/group-tours/{id}', [GroupTourController::class, 'update'])->whereNumber('id');
    Route::delete('/group-tours/{id}', [GroupTourController::class, 'destroy'])->whereNumber('id');

    // Flight Page Admin Routes
    Route::post('/flights/page', [FlightPageController::class, 'update']);
    Route::put('/flights/page', [FlightPageController::class, 'update']);

    // About Us Page Admin Routes
    Route::post('/about-page', [AboutPageController::class, 'update']);
    Route::put('/about-page', [AboutPageController::class, 'update']);

    // Contact Us Page Admin Routes
    Route::post('/contact-page', [ContactPageController::class, 'update']);
    Route::put('/contact-page', [ContactPageController::class, 'update']);
    
    // Staff Admin Routes
    Route::get('/staff', [StaffController::class, 'index']);
    Route::post('/staff', [StaffController::class, 'store']);
    Route::put('/staff/{id}', [StaffController::class, 'update']);
    Route::delete('/staff/{id}', [StaffController::class, 'destroy']);

    // Cruise Admin Routes
    Route::post('/cruise-page', [CruisePageController::class, 'update']);
    Route::put('/cruise-page', [CruisePageController::class, 'update']);
    Route::post('/cruises', [CruiseController::class, 'store']);
    Route::put('/cruises/{id}', [CruiseController::class, 'update']);
    Route::delete('/cruises/{id}', [CruiseController::class, 'destroy']);

    // Visa Page Admin Routes
    Route::post('/visa-page', [VisaPageController::class, 'update']);
    Route::put('/visa-page', [VisaPageController::class, 'update']);

    // Newsletter Subscribers Admin Route
    Route::get('/newsletter/subscribers', [NewsletterController::class, 'index']);
});
