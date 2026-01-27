# OWASP Juice Shop - Use Case Diagrams

## 1. User Authentication & Account Management

```mermaid
graph TB
    subgraph "Authentication System"
        User((User))
        Admin((Admin))
        
        User --> Login[Login]
        User --> Register[Register]
        User --> ForgotPassword[Reset Password]
        User --> ChangePassword[Change Password]
        User --> TwoFA[Two-Factor Authentication]
        User --> SecurityQuestions[Security Questions]
        
        Admin --> AdminLogin[Admin Login]
        Admin --> UserManagement[User Management]
        
        Login --> ValidateCredentials[Validate Credentials]
        Register --> CreateAccount[Create Account]
        ForgotPassword --> SendResetToken[Send Reset Token]
        ChangePassword --> UpdatePassword[Update Password]
        TwoFA --> VerifyToken[Verify 2FA Token]
        SecurityQuestions --> ValidateAnswers[Validate Security Answers]
        
        AdminLogin --> AdminGuard[Admin Guard Check]
        UserManagement --> ViewUsers[View All Users]
        UserManagement --> DeleteUser[Delete User]
    end
```

## 2. E-commerce Shopping System

```mermaid
graph TB
    subgraph "Shopping System"
        Customer((Customer))
        
        Customer --> BrowseProducts[Browse Products]
        Customer --> SearchProducts[Search Products]
        Customer --> ViewProduct[View Product Details]
        Customer --> AddToBasket[Add to Basket]
        Customer --> ViewBasket[View Basket]
        Customer --> UpdateQuantity[Update Item Quantity]
        Customer --> RemoveItem[Remove Item from Basket]
        Customer --> Checkout[Checkout Process]
        
        BrowseProducts --> ProductCatalog[Product Catalog]
        SearchProducts --> SearchEngine[Search Engine]
        ViewProduct --> ProductDetails[Product Details & Reviews]
        AddToBasket --> BasketService[Basket Service]
        ViewBasket --> BasketItems[View Basket Items]
        UpdateQuantity --> ModifyBasket[Modify Basket]
        RemoveItem --> ModifyBasket
        Checkout --> PaymentProcess[Payment Process]
        
        ProductDetails --> ProductReviews[Product Reviews]
        ProductReviews --> CreateReview[Create Review]
        ProductReviews --> LikeReview[Like Review]
        ProductReviews --> UpdateReview[Update Review]
    end
```

## 3. Payment & Order Management

```mermaid
graph TB
    subgraph "Payment System"
        Customer((Customer))
        
        Customer --> SelectPayment[Select Payment Method]
        Customer --> AddCard[Add Credit Card]
        Customer --> ApplyCoupon[Apply Coupon Code]
        Customer --> SelectDelivery[Select Delivery Method]
        Customer --> PlaceOrder[Place Order]
        Customer --> TrackOrder[Track Order]
        Customer --> OrderHistory[View Order History]
        
        SelectPayment --> PaymentMethods[Payment Methods]
        AddCard --> CardValidation[Card Validation]
        ApplyCoupon --> CouponValidation[Coupon Validation]
        SelectDelivery --> DeliveryOptions[Delivery Options]
        PlaceOrder --> ProcessPayment[Process Payment]
        PlaceOrder --> CreateOrder[Create Order]
        TrackOrder --> OrderStatus[Order Status]
        OrderHistory --> PastOrders[Past Orders]
        
        ProcessPayment --> PaymentGateway[Payment Gateway]
        CreateOrder --> OrderConfirmation[Order Confirmation]
    end
```

## 4. User Profile & Data Management

```mermaid
graph TB
    subgraph "Profile Management"
        User((User))
        
        User --> ViewProfile[View Profile]
        User --> UpdateProfile[Update Profile]
        User --> UploadAvatar[Upload Profile Image]
        User --> ManageAddresses[Manage Addresses]
        User --> ManageCards[Manage Payment Cards]
        User --> DataExport[Export Personal Data]
        User --> DataErasure[Request Data Deletion]
        User --> PrivacySettings[Privacy Settings]
        
        ViewProfile --> ProfileData[Profile Information]
        UpdateProfile --> SaveProfile[Save Profile Changes]
        UploadAvatar --> ImageUpload[Image Upload Service]
        ManageAddresses --> AddressBook[Address Book]
        ManageCards --> PaymentCards[Payment Cards]
        DataExport --> GenerateExport[Generate Data Export]
        DataErasure --> DeleteUserData[Delete User Data]
        PrivacySettings --> UpdatePrivacy[Update Privacy Settings]
        
        AddressBook --> AddAddress[Add Address]
        AddressBook --> EditAddress[Edit Address]
        AddressBook --> DeleteAddress[Delete Address]
        
        PaymentCards --> AddCard[Add Card]
        PaymentCards --> EditCard[Edit Card]
        PaymentCards --> DeleteCard[Delete Card]
    end
```

## 5. Feedback & Support System

```mermaid
graph TB
    subgraph "Customer Support"
        Customer((Customer))
        Admin((Admin))
        
        Customer --> SubmitFeedback[Submit Feedback]
        Customer --> FileComplaint[File Complaint]
        Customer --> ChatBot[Chat with Bot]
        Customer --> ContactSupport[Contact Support]
        
        Admin --> ViewFeedback[View All Feedback]
        Admin --> ViewComplaints[View Complaints]
        Admin --> RespondToComplaint[Respond to Complaint]
        
        SubmitFeedback --> FeedbackForm[Feedback Form]
        FileComplaint --> ComplaintForm[Complaint Form]
        ChatBot --> BotService[Chatbot Service]
        ContactSupport --> SupportTicket[Support Ticket]
        
        FeedbackForm --> StoreFeedback[Store Feedback]
        ComplaintForm --> StoreComplaint[Store Complaint]
        BotService --> BotResponse[Bot Response]
        
        ViewFeedback --> FeedbackList[Feedback List]
        ViewComplaints --> ComplaintsList[Complaints List]
        RespondToComplaint --> ComplaintResponse[Complaint Response]
    end
```

## 6. Security Challenge System

```mermaid
graph TB
    subgraph "Security Challenges"
        Hacker((Security Tester))
        Admin((Admin))
        
        Hacker --> ViewScoreboard[View Score Board]
        Hacker --> AttemptChallenge[Attempt Challenge]
        Hacker --> ViewHints[View Challenge Hints]
        Hacker --> SolveChallenge[Solve Challenge]
        Hacker --> ViewProgress[View Progress]
        Hacker --> CodingChallenge[Coding Challenge]
        
        Admin --> ChallengeManagement[Challenge Management]
        Admin --> ViewStatistics[View Challenge Statistics]
        
        ViewScoreboard --> ChallengeList[Challenge Categories]
        AttemptChallenge --> ChallengeLogic[Challenge Validation]
        ViewHints --> HintSystem[Hint System]
        SolveChallenge --> UpdateScore[Update Score]
        ViewProgress --> ProgressTracking[Progress Tracking]
        CodingChallenge --> CodeValidation[Code Validation]
        
        ChallengeList --> FilterChallenges[Filter by Category/Difficulty]
        ChallengeLogic --> AntiCheat[Anti-Cheat Detection]
        HintSystem --> HackingInstructor[Hacking Instructor]
        UpdateScore --> Notifications[Challenge Solved Notifications]
        ProgressTracking --> AccuracyTracking[Accuracy Tracking]
        CodeValidation --> FindItFixIt[Find It & Fix It Challenges]
        
        ChallengeManagement --> EnableDisable[Enable/Disable Challenges]
        ViewStatistics --> ChallengeStats[Challenge Statistics]
    end
```

## 7. File & Content Management

```mermaid
graph TB
    subgraph "File Management"
        User((User))
        Admin((Admin))
        
        User --> FileUpload[Upload Files]
        User --> ViewFiles[View Uploaded Files]
        User --> DownloadFile[Download Files]
        User --> DeleteFile[Delete Files]
        
        Admin --> FileServer[File Server Management]
        Admin --> QuarantineFiles[Quarantine Management]
        Admin --> LogFiles[View Log Files]
        
        FileUpload --> ValidateFile[File Validation]
        ViewFiles --> FileList[File Listing]
        DownloadFile --> ServeFile[Serve File]
        DeleteFile --> RemoveFile[Remove File]
        
        ValidateFile --> StoreFile[Store File]
        ValidateFile --> ScanFile[Security Scan]
        
        FileServer --> ManageFiles[Manage All Files]
        QuarantineFiles --> QuarantinedItems[Quarantined Files]
        LogFiles --> SystemLogs[System Log Files]
        
        ScanFile --> QuarantineFile[Quarantine Suspicious Files]
    end
```

## 8. Wallet & Cryptocurrency Features

```mermaid
graph TB
    subgraph "Digital Wallet"
        User((User))
        
        User --> CreateWallet[Create Wallet]
        User --> ViewBalance[View Balance]
        User --> TransferFunds[Transfer Funds]
        User --> Web3Wallet[Web3 Wallet Integration]
        User --> NFTMinting[NFT Minting]
        User --> CryptoPayment[Cryptocurrency Payment]
        
        CreateWallet --> GenerateWallet[Generate Wallet Address]
        ViewBalance --> CheckBalance[Check Wallet Balance]
        TransferFunds --> ProcessTransfer[Process Transfer]
        Web3Wallet --> ConnectWeb3[Connect Web3 Wallet]
        NFTMinting --> MintNFT[Mint NFT Token]
        CryptoPayment --> ProcessCrypto[Process Crypto Payment]
        
        GenerateWallet --> WalletService[Wallet Service]
        CheckBalance --> BalanceService[Balance Service]
        ProcessTransfer --> TransferService[Transfer Service]
        ConnectWeb3 --> Web3Service[Web3 Service]
        MintNFT --> NFTService[NFT Service]
        ProcessCrypto --> CryptoService[Crypto Service]
    end
```

## 9. Recycling & Environmental Features

```mermaid
graph TB
    subgraph "Recycling System"
        Customer((Customer))
        Admin((Admin))
        
        Customer --> RequestPickup[Request Recycling Pickup]
        Customer --> SchedulePickup[Schedule Pickup]
        Customer --> ViewRecycling[View Recycling History]
        Customer --> EarnRewards[Earn Recycling Rewards]
        
        Admin --> ManagePickups[Manage Pickups]
        Admin --> ViewRecyclingStats[View Recycling Statistics]
        
        RequestPickup --> PickupForm[Pickup Request Form]
        SchedulePickup --> SchedulingService[Scheduling Service]
        ViewRecycling --> RecyclingHistory[Recycling History]
        EarnRewards --> RewardSystem[Reward System]
        
        PickupForm --> ValidateRequest[Validate Pickup Request]
        SchedulingService --> CreateSchedule[Create Pickup Schedule]
        RecyclingHistory --> RecyclingData[Recycling Data]
        RewardSystem --> CalculateRewards[Calculate Rewards]
        
        ManagePickups --> PickupManagement[Pickup Management]
        ViewRecyclingStats --> RecyclingAnalytics[Recycling Analytics]
    end
```

## Key Actors Summary

- **User/Customer**: Regular application users who shop, create accounts, and interact with the application
- **Admin**: Administrative users with elevated privileges for system management
- **Security Tester/Hacker**: Users attempting to solve security challenges and find vulnerabilities
- **System**: Automated processes and services that handle business logic

## Security Vulnerabilities by Use Case

This application intentionally contains security vulnerabilities for educational purposes:

1. **Authentication**: SQL injection, weak passwords, broken authentication
2. **Authorization**: Privilege escalation, broken access control
3. **Input Validation**: XSS, injection attacks, file upload vulnerabilities
4. **Session Management**: Session fixation, insecure session handling
5. **Data Protection**: Sensitive data exposure, inadequate encryption
6. **Business Logic**: Price manipulation, workflow bypasses
7. **Security Misconfiguration**: Default credentials, verbose error messages

Each use case represents potential attack vectors that security testers can explore to understand common web application vulnerabilities.