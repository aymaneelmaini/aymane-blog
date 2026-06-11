---
title: "demo"
slug: "demo"
excerpt: "coming soon"
publishedAt: "2025-01-05"
coverUrl: null
readingTime: 0
published: true
tags: []
---

### **Technical How 1 Millisecond Broke Our Rewards**

In our latest system update, we found a strange bug. A user finished their profile but ended up with -50 reward points instead of 0 or +50. This happened because of how the database handles many tasks at the same time.

#### **1. The Heart of the Database: Storage Engine**

To understand this, we need to look at the **DBMS Architecture**. Inside the database, there is a "Storage Engine". This engine has two very important parts:

- **The Transaction Manager:** This is the coordinator. It ensures that every action follows the rules of integrity.
- **The Lock Manager:** This is the guard. It uses **locks** to protect data records so two people don't change the same thing at once.

#### **2. Latches vs. Locks**

The database uses two types of protection:

- **Latches:** These are very fast and protect the "physical" parts of the database, like a page of data.
- **Locks:** These are "logical" guards. They protect the actual information (like your reward points) for the whole time a transaction is running.

#### **3. The "Optimistic" Strategy**

Our system uses **Optimistic Concurrency Control (OCC)**. This strategy assumes that conflicts between users are rare, so it doesn't block anyone immediately. It works in phases:

1. **Read Phase:** The system starts the work.
2. **Validation Phase:** Right before saving, the database checks: _"Has the data changed since I started?"_.
3. **Write Phase:** If nothing changed, it saves the work.

#### **4. The 1ms Bug: A "Lost Update"**

When the user deleted and re-uploaded their ID within **1 millisecond**, 7 events hit the database at once.

- **Transaction A** (Delete -50) and **Transaction B** (Re-upload +50) both started at the same time.
- Transaction A finished first and saved.
- When Transaction B reached its **Validation Phase**, it saw that Transaction A had already changed the data. To prevent a "Lost Update," the database rejected Transaction B with an **optimistic-lock error**.

Because the "+50" part was rejected and not tried again, the user was left with -50 points.

#### **Learn More**

This issue is a classic lesson in database design. Most of these ideas, including how the **Lock Manager** and **Transaction Manager** work together, are taken from **Alex Petrov’s book, _Database Internals_**. If you want to dive deeper into these "dots," I highly recommend reading the **Concurrency Control** chapter. It explains how databases manage these "Optimistic" vs "Pessimistic" trade-offs.
